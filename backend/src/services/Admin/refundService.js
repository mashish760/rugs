const { fn, col, Op } = require("sequelize");
const WalletTransaction = require("../../models/walletTransactionModel.js");
const User = require("../../models/userModel.js");
const Order = require("../../models/orderModel.js");
const Refund = require("../../models/refundModel.js");
const { sequelize } = require("../../models/index.js");
const { refundProcessed } = require("../../config/emailMessages.js");
const ReturnSetting = require("../../models/returnSettingModel.js");
const Return = require("../../models/returnModel.js");
const helpers = require("../../config/helpers");
const UserAddress = require("../../models/userAddressModel.js");

exports.store = async (data) => {
    try {
        const order = await Order.findByPk(data.orderId, {
            attributes: ["id", "order_no", "user_id", "total_amount", "payment_status", "payment_mode", "cancellation_reason", "order_status", "is_refunded"],
            include: { model: Return }
        });

        if (!order) {
            return {
                status: false,
                statusCode: 400,
                message: "Order ID not found!",
                data: {}
            };
        }

        if (!order.Return || Object.keys(order.Return).length == 0) refundValidations({ data });

        if (order.is_refunded == 1) {
            return {
                status: false,
                statusCode: 400,
                message: "Order already refunded!",
                data: {}
            };
        }

        if (order.is_refunded == 2) {
            return {
                status: false,
                statusCode: 400,
                message: "Refund in process!",
                data: {}
            };
        }

        if (order.order_status != "returned" && order.payment_status == "COD") {
            return {
                status: false,
                statusCode: 400,
                message: "Only returned orders can be refunded in case of 'COD'!",
                data: {}
            };
        }

        if (!["cancelled", "returned", "shipped"].includes(order.order_status)) {
            return {
                status: false,
                statusCode: 400,
                message: 'Only "cancelled", "returned", "shipped" orders can be refunded!',
                data: {}
            };
        }

        let walletRefundAmount = 0;
        let originalSourceAmount = 0;

        const refundData = {
            order_id: data.orderId,
            reason: order?.Return?.reason || data.reason,
            other_reason: order?.Return?.remark || data.otherReason,
            mode_of_refund: order?.Return?.refund_type || data.modeOfRefund,
            status: (order?.Return?.refund_type || data.modeOfRefund) == "Wallet" ? "Complete" : "Pending",
            request_date_time: new Date(),
            payment_date_time: new Date(),
            amount: order.total_amount,
            source: "Admin"
        };

        const transaction = await sequelize.transaction();
        try {
            const refund = await Refund.create(refundData, { transaction });

            if ((order?.Return?.refund_type || data.modeOfRefund) == "Wallet") {
                const walletTransactionData = {
                    user_id: order.user_id,
                    type: "Refund",
                    order_id: data.orderId,
                    refund_id: refund.id,
                    status: "Completed",
                    amount: order.total_amount,
                    date: new Date(),
                    remarks: null,
                    created_by: "Admin"
                };

                const walletTransaction = await WalletTransaction.create(walletTransactionData, { transaction });
                walletRefundAmount = walletTransactionData.amount;

                const user = await User.findByPk(data.user_id, { attributes: ["id", "wallet"] });
                const newBalance = parseFloat(user.wallet) + parseFloat(walletRefundAmount);
                await User.update({ wallet: newBalance }, {
                    where: { id: data.userId },
                    transaction
                });
            } else {
                // Refund to wallet if any amount was deducted from wallet
                const walletUsed = await WalletTransaction.findOne({
                    where: {
                        order_id: order.id,
                        type: "Deduction",
                    },
                    attributes: ["amount"],
                    raw: true,
                });

                if (walletUsed) {
                    const data = {
                        user_id: order.user_id,
                        type: "Refund",
                        order_id: order.id,
                        status: "Completed",
                        amount: parseFloat(walletUsed.amount),
                        date: new Date(),
                        created_by: "Admin",
                    };

                    await WalletTransaction.create(data, { transaction });

                    const user = await User.findByPk(data.user_id, { attributes: ["id", "wallet"] });
                    const newBalance = parseFloat(user.wallet) + parseFloat(walletRefundAmount);
                    await User.update({ wallet: newBalance }, {
                        where: { id: data.user_id },
                        transaction
                    });
                }

                // Razorpay for remaining amount (onlineReturnAmount)
                await helpers.refundPayment(order.utr_number);
            }

            await Order.update({ is_refunded: 1 }, {
                where: { id: data.orderId },
                transaction
            });

            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        await sendRefundProcessedEmail({
            originalSourceAmount,
            walletRefundAmount,
            orderNum: order.order_no,
            userId: order.user_id,
            userAddressId: order.userAddressId
        });

        return {
            status: true,
            statusCode: 200,
            message: "Refund created.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: {}
        };
    }
};

exports.list = async ({ page = 1, pageSize = 10, search, statusFilter, fromDate = undefined, toDate = undefined, returnStatus }) => {
    try {
        let whereClause = {};
        if (statusFilter) whereClause.status = statusFilter;
        let dateFilter = helpers.dateFilterFun(fromDate, toDate);
        if (dateFilter) {
            whereClause.created_at = dateFilter?.created_at;
        }
        if(returnStatus)
        {
            whereClause={...whereClause,status:returnStatus}
        }
        let orderInclude = {
            model: Order,
            attributes: ["order_no"],
            include: {
                model: User,
                attributes: ["id", "first_name", "last_name"],
                as: "user"
            }
        };
        if (search) {
            whereClause[Op.or] = [
                { '$Order.order_no$': { [Op.like]: `%${search}%` } },
                { '$Order.user.first_name$': { [Op.like]: `%${search}%` } },
                { '$Order.user.last_name$': { [Op.like]: `%${search}%` } },
                {
                    [Op.and]: [
                        { '$Order.user.first_name$': { [Op.like]: `%${search.split(' ')[0]}%` } },
                        { '$Order.user.last_name$': { [Op.like]: `%${search.split(' ')[1] || ''}%` } }
                    ]
                }
            ];
        }

        const { rows: refunds, count } = await Refund.findAndCountAll({
            where: whereClause,
            include: orderInclude,
            order: [["created_at", "DESC"]],
            limit: parseInt(pageSize),
            offset: (parseInt(page) - 1) * parseInt(pageSize),
            subQuery: false
        });

        const mappedRefunds = refunds.map(refund => {
            const orderNo = refund.Order?.order_no || null;
            const custName = refund.Order?.user
                ? `${refund.Order.user.first_name} ${refund.Order.user.last_name}`
                : null;
            const custId = refund.Order?.user?.id || null;
            if (refund.dataValues?.Order) {
                delete refund.dataValues.Order;
            }

            return {
                ...refund.dataValues,
                orderNo,
                custName,
                custId
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: {
                refunds: mappedRefunds,
                count,
                totalPages: Math.ceil(count / pageSize),
                currentPage: parseInt(page)
            }
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: [],
        };
    }
};

const sendRefundProcessedEmail = async ({ originalSourceAmount, walletRefundAmount, orderNum, userId, userAddressId }) => {
    let walletAndOriginalSourceDiv = "";
    if (originalSourceAmount > 0) {
        walletAndOriginalSourceDiv += `
            <div class="warning-box">
                <h3>Refund Amount:</h3>
                <div>${originalSourceAmount} will be credited to your original payment method.</div>
            </div>
        `;
    }

    if (walletRefundAmount > 0) {
        walletAndOriginalSourceDiv += `
            <div class="warning-box">
                <h3>Refund Amount:</h3>
                <div>${walletRefundAmount} will be credited to your wallet.</div>
            </div>
        `;
    }

    const user = await User.findByPk(userId, { attributes: ["first_name", "email"] });
    let email = user.email;
    if (!email) {
        const shippingAddress = UserAddress.findByPk(userAddressId, { attributes: ["email"] });
        email = shippingAddress.email;
    }

    const settings = await ReturnSetting.findOne({ attributes: ["max_days_for_refund"] });

    const message = refundProcessed({
        baseUrl: process.env.WEB_BASE_URL,
        name: user.first_name || "",
        orderNum,
        refundDays: settings.max_days_for_refund,
        walletAndOriginalSourceDiv
    });

    helpers.sendMail({ to: user.email, subject: "Refund Processed", message });
};

const refundValidations = ({ data }) => {
    try {
        const reasons = [
            "Ordered by mistake",
            "No longer needed the item",
            "Found a better price elsewhere",
            "Changed my mind",
            "Ordered the wrong item/variant (size, color, etc.)",
            "Delivery time is too long",
            "Payment failed",
            "Shipping cost is too high",
            "Product is not as described",
            "Wrong item received",
            "Product missing parts or accessories",
            "Received a defective or damaged item",
            "Size issue",
            "Changed my mind",
            "Found a better alternative",
            "Don’t like the quality",
            "Not worth the price",
            "Item arrived too late",
            "Package was tampered with",
            "Received empty package",
            "Other"
        ];

        if (!data.reason) {
            throw new Error("Reason is required!");
        } else if (!reasons.includes(data.reason)) {
            throw new Error(" Reason must be one of " + reasons);
        } else if (data.reason == "Other" && !data.otherReason) {
            throw new Error("Please provide other reason!")
        }

        return;
    } catch (err) {
        throw err;
    }
};

// exports.refundAndReturnReport = async ({ page, pageSize, fromDate, toDate }) => {
//     try {
//         // Build date filter for orders
//         let dateFilter = {};
//         if (fromDate && toDate) {
//             dateFilter = {
//                 created_at: {
//                     [Op.between]: [fromDate, toDate]
//                 }
//             };
//         } else if (fromDate) {
//             dateFilter = {
//                 created_at: {
//                     [Op.gte]: fromDate,
//                     [Op.lt]: new Date(new Date(fromDate).setDate(new Date(fromDate).getDate() + 1))
//                 }
//             };
//         } else if (toDate) {
//             dateFilter = {
//                 created_at: {
//                     [Op.gte]: toDate,
//                     [Op.lt]: new Date(new Date(toDate).setDate(new Date(toDate).getDate() + 1))
//                 }
//             };
//         }

//         // const refunds =

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data retrieved successfully.",
//             data: {
//                 mappedProducts,
//                 totalRecords: count,
//                 totalPages: Math.ceil(count / pageSize),
//                 currentPage: page
//             }
//         };
//     } catch (error) {
//         console.error("Product report error:", error);
//         return {
//             status: false,
//             statusCode: 422,
//             message: "Something went wrong while retrieving products' data!",
//             data: { error: error.message }
//         };
//     }
// };

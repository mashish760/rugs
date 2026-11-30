const Media = require("../../models/mediaModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Order = require("../../models/orderModel");
const ProductMedia = require("../../models/productMediaModel");
const helpers = require("../../config/helpers");
const Product = require("../../models/productModel");
const UserAddress = require("../../models/userAddressModel");
const User = require("../../models/userModel");
const walletTransactionService = require("../../services/Admin/walletTransactionService");

const { Op, fn, col, where } = require("sequelize");

// exports.list = async (reqBody) => {
//     try {
//         const { search, page = 1, limit = 10 } = reqBody;

//         const offset = (page - 1) * limit;

//         const whereCondition = search
//             ? {
//                 [Op.or] : [
//                     { first_name: { [Op.like]: `%${search}%` } },
//                     { last_name: { [Op.like]: `%${search}%` } },
//                     { mobile_number: { [Op.like]: `%${search}%` } },
//                     { email: { [Op.like]: `%${search}%` } },
//                     where(
//                         fn('concat', col('first_name'), ' ', col('last_name')),
//                         { [Op.like]: `%${search}%` }
//                     ),
//                 ]
//             }
//             : {};

//         let { rows: users, count } = await User.findAndCountAll({
//             where: whereCondition,
//             attributes: ["id", "first_name","last_name","email","mobile_number","created_at","received_sms","received_email","status", "source"],
//             limit: parseInt(limit),
//             offset: parseInt(offset),
//             order: [["created_at", "DESC"]],
//         });

//         users = await Promise.all(users.map(async user => {
//             const  { data } = await walletTransactionService.getUserBalance({ userId: user.id });

//             return {
//                 ...user.dataValues,
//                 walletBalance: data.balance
//             }
//         }));

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Data retrieved successfully.",
//             data: {
//                 users,
//                 totalRecords: count,
//                 totalPages: Math.ceil(count / limit),
//                 currentPage: parseInt(page),
//             },
//         };
//     } catch (error) {
//         console.log("error:", error)
//         return {
//             status: false,
//             statusCode: 422,
//             message: "Something went wrong while retrieving User!",
//             data: {},
//         };
//     }
// };

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10 } = reqBody;

        const offset = (page - 1) * limit;

        const whereCondition = search
            ? {
                [Op.or]: [
                    { first_name: { [Op.like]: `%${search}%` } },
                    { last_name: { [Op.like]: `%${search}%` } },
                    { mobile_number: { [Op.like]: `%${search}%` } },
                    { email: { [Op.like]: `%${search}%` } },
                    where(
                        fn('concat', col('first_name'), ' ', col('last_name')),
                        {
                            [Op.like]: `%${search}%`
                        },
                    ),
                ]
            }
            : {};

        if (reqBody.role) {
            whereCondition.role = reqBody.role;
        }

        const queryOptions = {
            where: whereCondition,
            attributes: [
                "id", "first_name", "last_name", "email", "mobile_number",
                "created_at", "received_sms", "received_email", "status", "source","company_name", "business_details", "pin_code", "state"
            ],
            order: [["created_at", "DESC"]],
        };

        // If NO search → use pagination
        if (!search) {
            queryOptions.limit = parseInt(limit);
            queryOptions.offset = parseInt(offset);
        }

        let { rows: users, count } = await User.findAndCountAll(queryOptions);

        users = await Promise.all(users.map(async user => {
            const { data } = await walletTransactionService.getUserBalance({ userId: user.id });

            return {
                ...user.dataValues,
                walletBalance: data.balance
            };
        }));

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                users,
                totalRecords: count,
                totalPages: search ? 1 : Math.ceil(count / limit),
                currentPage: search ? 1 : parseInt(page),
            },
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving users!",
            data: {},
        };
    }
};

exports.view = async (userId) => {
    try {
        const user = await User.findByPk(userId);

        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        };

        const lastOrder = await Order.findOne({
            where: { user_id: userId },
            order: [["created_at", "DESC"]],
            include: {
                model: OrderDetail,
                as: "order_details",
                include: {
                    model: Product,
                    attributes: ["title"],
                    as: "products",
                    include: {
                        model: Media,
                        attributes: [[fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
                        as: "Thumbnail",
                    }
                }
            }
        });

        const address = await UserAddress.findOne({
            where: { user_id: userId }
        });

        // const  { data } = await walletTransactionService.getUserBalance({ userId: user.id });


        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                user,
                lastOrder,
                address
            },
        };
    } catch (error) {
        // console.log("error:", error)
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving User!",
            data: {},
        };
    }
};

exports.store = async (reqBody, req) => {
    try {
        const users = await User.create({
            first_name: reqBody.first_name,
            last_name: reqBody.last_name,
            email: reqBody.email,
            mobile_number: reqBody.mobile_number,
            received_sms: reqBody.received_sms,
            received_email: reqBody.received_email,
            source: "Admin"
        });
        return { status: true, statusCode: 200, message: "User Created Successfully.", data: users };

    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during User creation.", data: {} };
    }
};

exports.update = async (reqBody, reqParam) => {
    try {
        const users = await User.findByPk(reqParam.id);
        if (!users) {
            return { status: false, statusCode: 404, message: "User not found.", data: {} };
        }
        await users.update({
            first_name: reqBody.first_name,
            last_name: reqBody.last_name,
            email: reqBody.email,
            mobile_number: reqBody.mobile_number,
            received_sms: reqBody.received_sms,
            received_email: reqBody.received_email,
        });

        return { status: true, statusCode: 200, message: "User updated successfully.", data: {} }; // Return updated User data
    } catch (error) {

        return { status: false, statusCode: 500, message: "Something went wrong during User update.", data: {} };
    }
};

exports.updateStatus = async (reqBody) => {
    try {
        const users = await User.update(
            {
                status: reqBody.status
            },
            { where: { id: reqBody.id } }
        );
        return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};

exports.addressAndBalance = async (userId) => {
    try {
        const userAddresses = await UserAddress.findAll({
            where: { user_id: userId },
            order: [["created_at", "DESC"]],
        });
        const userBalance = await walletTransactionService.getUserBalance({ userId });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: { userAddresses, userBalance: userBalance.data.balance },
        };
    } catch (error) {
        // console.log("error:", error)
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving User.",
            data: {},
        };
    }
};


exports.customerReport = async ({ page, pageSize, search, status, fromDate, toDate }) => {
    try {
        let dateFilter = helpers.dateFilterFun(fromDate, toDate);
       
        const orders = await Order.findAll({
            where: {
                ...dateFilter
            },
            attributes: ["id", "user_id", "order_status", "total_amount", "created_at"],
            raw: true
        });
        const userIds = [...new Set(orders.map(order => order.user_id))];
        const { rows: users, count } = await User.findAndCountAll({
            where: {
                id: userIds
            },
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true
        });

        let repeatCustomerCount = 0;
        let totalOrderAmountAll = 0;
        let newCustomerCount = 0;

        const mappedUsers = users.map(user => {
            const userOrders = orders.filter(order => order.user_id === user.id);
            const totalAmount = userOrders.reduce((acc, order) => acc + parseFloat(order.total_amount || 0), 0);
            totalOrderAmountAll += totalAmount;

            const firstOrderDate = userOrders.reduce((earliest, order) => {
                const orderDate = new Date(order.created_at);
                return orderDate < earliest ? orderDate : earliest;
            }, new Date(userOrders[0]?.created_at || new Date()));

            // Check if first order is in selected date range
            if (fromDate && toDate && firstOrderDate >= new Date(fromDate) && firstOrderDate <= new Date(toDate)) {
                newCustomerCount++;
            }

            if (userOrders.length > 1) repeatCustomerCount++;

            const lastOrderDate = userOrders.sort((a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
            )[0]?.created_at;

            return {
                ...user,
                fullName: user.first_name + " " + user.last_name,
                orderCount: userOrders.length,
                totalOrderAmount: totalAmount.toFixed(2),
                lastOrderDate: lastOrderDate || null
            };
        });

        const totalCustomers = userIds.length;
        const repeatPurchaseRate = totalCustomers > 0 ? ((repeatCustomerCount / totalCustomers) * 100).toFixed(2) : 0;
        const customerLifetimeValue = totalCustomers > 0 ? (totalOrderAmountAll / totalCustomers).toFixed(2) : 0;

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                users: mappedUsers,
                totalRecords: count,
                totalPages: Math.ceil(count / pageSize),
                currentPage: page,
                metrics: {
                    totalCustomers,
                    newCustomers: newCustomerCount,
                    repeatPurchaseRate: `${repeatPurchaseRate}%`,
                    customerLifetimeValue: customerLifetimeValue
                }
            }
        };
    } catch (error) {
        console.error("Customer report error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving User.",
            data: { error: error.message }
        };
    }
};


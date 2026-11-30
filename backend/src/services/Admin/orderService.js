const Order = require("../../models/orderModel");
const User = require("../../models/userModel");
const UserAddress = require("../../models/userAddressModel");
const OrderDetail = require("../../models/oderDetailsModels");
const Media = require("../../models/mediaModel");
const Sequelize = require("sequelize");
const { Op, literal } = require("sequelize");
const Product = require("../../models/productModel");
const ProductVariant = require("../../models/productVariantModel");
const { getImageUrl } = require("../../config/helpers");
const HsnTax = require("../../models/hsnTaxModel");
const GlobalTax = require("../../models/globalTaxModel");
const CouponCode = require("../../models/couponCodeModel");
const CompanyDetail = require("../../models/companyDetailsModel");
const ShippingCharge = require("../../models/shippingChargesModel");
const walletTransactionService = require("../../services/Admin/walletTransactionService");
const { sequelize } = require("../../models");
const WalletTransaction = require("../../models/walletTransactionModel");
const Refund = require("../../models/refundModel");
const images = require("../../../public/logo.js");
const pdfMake = require("pdfmake/build/pdfmake.js");
const vfsFonts = require("pdfmake/build/vfs_fonts.js");
pdfMake.vfs = vfsFonts.pdfMake.vfs;

const fs = require("fs");
const HsnCode = require("../../models/HsnCodeModel.js");
const Inventory = require("../../models/inventoryModel.js");
const ShippingLoginDetails = require("../../models/shippingLoginDetails.js");
const { default: axios } = require("axios");
const Return = require("../../models/returnModel.js");
const Warehouse = require("../../models/warehouseModel.js");
const helpers = require("../../config/helpers.js");
const ReturnSetting = require("../../models/returnSettingModel.js");
const { orderCancellation, orderRejection, orderShipped, orderDelivered, orderConfirmation, orderDeliveredAdmin } = require("../../config/emailMessages.js");
const puppeteer = require('puppeteer');
const Enquiry = require("../../models/enquiryModel.js");
const { orderPlacedMessage, orderConfirmedMessage, orderRejectedMessage, orderShippedMessage, orderDeliveredMessage, returnPickedUpMessage, orderDeliveredAdminMessage } = require("../../config/smsMessages.js");

exports.list = async (reqBody) => {
    try {
        let { search, page = 1, limit = 10, type = "success", order_status = undefined, delevery_status = undefined, customerId = undefined, fromDate, toDate } = reqBody;
        const offset = (page - 1) * limit;
        const orderWhere = { order_type: type };
        if (customerId !== undefined) {
            orderWhere.user_id = customerId;
        }

        if (order_status == 'All') {
            order_status = undefined;
        }
        if (delevery_status == 'All') {
            delevery_status = undefined;
        }
        let dateFilter = helpers.dateFilterFun(fromDate, toDate);
        if (dateFilter) {
            orderWhere.created_at = dateFilter?.created_at;
        }

        if (order_status) orderWhere.order_status = { [Op.like]: `%${order_status}%` };
        if (delevery_status) orderWhere.delivery_status = { [Op.like]: `%${delevery_status}%` };
        let userWhere = {};
        if (search) {
            const orderSearchConditions = [
                { order_no: { [Op.like]: `%${search}%` } },
                { payment_status: { [Op.like]: `%${search}%` } },
                { payment_mode: { [Op.like]: `%${search}%` } },
                { order_status: { [Op.like]: `%${search}%` } },
                { source: { [Op.like]: `%${search}%` } }
            ];

            orderWhere[Op.or] = [
                ...orderSearchConditions,
                { '$user.first_name$': { [Op.like]: `%${search}%` } },
                { '$user.last_name$': { [Op.like]: `%${search}%` } },
                Sequelize.where(
                    Sequelize.fn("concat", Sequelize.col("user.first_name"), " ", Sequelize.col("user.last_name")),
                    {
                        [Op.like]: `%${search}%`
                    }
                )
            ];
        }

        const { rows: orders, count } = await Order.findAndCountAll({
            where: orderWhere,
            include: [
                {
                    model: User,
                    as: "user",
                    where: userWhere,
                    required: false
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
            subQuery: false
        });
        const [cancelOrderCount, completedOrderCount, returnOrderCount, pendingOrderCount, allOrder] = await Promise.all([
            Order.count({ where: { order_status: 'cancelled', order_type: type } }),
            Order.count({ where: { order_status: 'completed', order_type: type } }),
            Order.count({ where: { order_status: 'returned', order_type: type } }),
            Order.count({ where: { order_status: 'pending', order_type: type } }),
            Order.count({ where: { order_type: type } }),
        ]);
        const orderHeader = { cancelOrderCount, completedOrderCount, returnOrderCount, pendingOrderCount, totalRecords: allOrder }

        const deliveredOrderIds = orders.map(order => {
            if (order.order_status == "delivered") return order.id
            
            return null;
        }).filter(Boolean);

        const returns = await Return.findAll({
            where: { order_id: deliveredOrderIds },
            raw: true
        });

        const formattedOrders = orders.map((order) => ({
            id: order.id,
            order_no: order.order_no,
            order_date: order.created_at,
            customer: order.user
                ? `${order.user.first_name} ${order.user.last_name}`
                : null,
            total_items: order.total_itmes,
            source: order.source,
            total_amount: order.total_amount,
            payment_status: order.payment_status,
            order_status: order.order_status,
            payment_mode: order.payment_mode == "cod" || order.payment_mode == "cod"
                ? "COD"
                : order.payment_mode,
            delivery_status: "pending",
            return_requested: returns.find(returnRow => returnRow.order_id == order.id )?.request_status == "Requested"
                ? true
                : false
        }));
        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                orders: formattedOrders,
                totalRecords: count,
                orderHeader,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        console.error("Error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving orders.",
            data: {},
        };
    }
};

exports.view = async (reqParam) => {
    try {
        const id = reqParam.id;

        const order = await Order.findOne({
            where: { id },
            include: [
                {
                    model: User,
                    as: "user",
                    attributes: {
                        exclude: ["created_at", "updated_at", "password"],
                    },
                },
                {
                    model: UserAddress,
                    as: "bill_to",
                    attributes: { exclude: ["created_at", "updated_at"] },
                    paranoid: false
                },
                {
                    model: UserAddress,
                    as: "ship_to",
                    attributes: { exclude: ["created_at", "updated_at"] },
                    paranoid: false
                },
                {
                    model: OrderDetail,
                    as: "order_details",
                    attributes: { exclude: ["created_at", "updated_at"] },
                    include: [
                        {
                            model: Product,
                            as: "products",
                            attributes: {
                                exclude: ["created_at", "updated_at"],
                            },
                            include: [
                                {
                                    model: Media,
                                    as: "Thumbnail",
                                    attributes: ["id", "file"],
                                },
                            ],
                        },
                        {
                            model: ProductVariant,
                            as: "varients",
                            attributes: {
                                exclude: ["created_at", "updated_at"],
                            },
                        },
                    ],
                },
                { model: WalletTransaction, where: { type: "Deduction" }, required: false },
                {
                    model: Return,
                    attributes: [
                        "id",
                        "reason",
                        "remark",
                        "request_status",
                        "shipment_status",
                        "delivery_status",
                        "request_date_time",
                        "return_date_time",
                        "awb_code",
                        "delivery_scans",
                        "source",
                        "images"
                    ]
                }
            ],
            // attributes: { exclude: ["created_at", "updated_at"] },
        });

        // console.log("orders:", order,".........................................................")

        if (!order) {
            return {
                status: false,
                statusCode: 404,
                message: "Order not found.",
                data: {},
            };
        }

        const returns = {
            ...order?.Return?.dataValues,
            images: Array.isArray(order?.Return?.images)
                ? order.Return.images.map(image => process.env.AWS_URL + "/" + image)
                : []
        };

        const formattedOrder = {
            id: order.id,
            order_no: order.order_no,
            user_id: order.user_id,
            billing_address: order.billing_address,
            shipping_address: order.shiping_address,
            total_items: order.total_itmes,
            source: order.source,
            sub_total_amount: order.sub_total_amount,
            coupon_code_id: order.coupon_code_id_used,
            coupon_discount: order.coupon_discount,
            total_amount: order.total_amount,
            payment_status: order.payment_status,
            order_status: order.order_status,
            courier_order_id: order.shipment_order_id,
            shipment_id: order.shipment_id,
            awb_code: order.awb_code,
            order_type: order.order_type,
            payment_mode: order.payment_mode,
            utr_number: order.utr_number,
            user: order.user || null,
            bill_to: order.bill_to || null,
            ship_to: order.ship_to || null,
            is_refunded: order.is_refunded,
            // return: order.Return,
            return: returns,
            shipping_charges: order.shipping_charges,
            created_at: order.created_at,
            processed_at: order.order_processed_date_time,
            totalTax: order.tax,
            cancellation_reason: order.cancellation_reason,
            other_cancellation_reason: order.other_cancellation_reason,
            cancellation_date_time: order.cancellation_date_time,
            order_details: order.order_details.map((detail) => ({
                id: detail.id,
                order_id: detail.order_id,
                product_id: detail.product_id,
                varient_id: detail.varient_id,
                total_qtn: detail.total_qtn,
                unit_price: detail.unit_price,
                total_amount: detail.total_amount,
                tax: detail.tax,
                product: detail.products
                    ? {
                        id: detail.products.id,
                        title: detail.products.title,
                        description: detail.products.description,
                        price: detail.products.price,
                        compare_price: detail.products.compare_price,
                        sku: detail.products.sku,
                        quantity: detail.products.quantity,
                        is_featured: detail.products.is_featured,
                        is_trending: detail.products.is_trending,
                        thumbnail: detail.products.Thumbnail
                            ? {
                                id: detail.products.Thumbnail.id,
                                url: getImageUrl(
                                    detail.products.Thumbnail.file
                                ),
                            }
                            : null,
                    }
                    : null,
                variant: detail.varients
                    ? {
                        id: detail.varients.id,
                        name: detail.varients.name,
                        sku: detail.varients.sku,
                        price: detail.varients.price,
                        stock_status: detail.varients.stock_status,
                        combination: detail.varients.combination,
                    }
                    : null,
            })),
            walletUsed: order.WalletTransaction
        };

        return {
            status: true,
            statusCode: 200,
            message: "Order details fetched successfully.",
            data: {
                order: formattedOrder,
            },
        };
    } catch (error) {
        console.error("Order view error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving Order details.",
            data: {},
        };
    }
};

// This commented order creation sets orderStatus as "Processing" and creates shipment order for paid orders
// exports.createOrder = async (data) => {
//     try {
//         const variantData = data.productsAndVariants.filter(
//             (pnv) => pnv.variant_id != null && pnv.variant_id != undefined
//         );

//         const productData = data.productsAndVariants.filter(
//             (pnv) => pnv.variant_id == null || pnv.variant_id == undefined
//         );

//         data.variants = variantData;
//         data.products = productData;

//         let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await this.fetchCalculation(data);

//         const prefix = "TBM";
//         const lastOrder = await Order.findOne({
//             order: [["id", "DESC"]],
//             attributes: ["order_no"],
//         });

//         let newOrderNumber = 1;
//         if (lastOrder && lastOrder.order_no) {
//             const lastNumber = parseInt(
//                 lastOrder.order_no.replace(prefix, ""),
//                 10
//             );
//             newOrderNumber = lastNumber + 1;
//         }

//         const formattedOrderNo = `${prefix}${String(newOrderNumber).padStart(4, "0")}`;

//         const transaction = await sequelize.transaction();
//         try {
//             const subTotalAmount = subTotal;
//             const totalAmount = orderPrice + data.wallet_deduction;

//             var order = await Order.create(
//                 {
//                     order_no: formattedOrderNo,
//                     user_id: data.user_id, // Check if ID is valid
//                     billing_address: data.billing_address, //Check if valid
//                     shiping_address: data.shipping_address, //Check if valid
//                     total_itmes: products.length + variants.length,
//                     source: "Admin",
//                     sub_total_amount: subTotalAmount,
//                     coupon_code_id_used: couponDisc.id,
//                     coupon_discount: couponDisc.amount,
//                     shipping_charges: shippingCharges,
//                     total_amount: totalAmount,
//                     payment_status: data.payment_status,
//                     order_status: data.payment_status == "Paid"
//                         ? "processing"
//                         : "pending",
//                     order_type: "success",
//                     supply_type: supplyType,
//                     payment_mode: data.payment_mode,
//                     utr_number: data.utr_number,
//                     tax: totalTax
//                 },
//                 { transaction }
//             );

//             var productDetails = products.map((product) => ({
//                 order_id: order.id,
//                 product_id: product.product_id,
//                 // varient_id: product.variant_id,
//                 total_qtn: product.quantity,
//                 unit_price: product.amount,
//                 sub_total_amount: product.subTotal,
//                 coupon_code_id: product.coupon_code_id,
//                 coupon_discount: product.coupon_discount,
//                 additional_discount: product.additionalDiscount,
//                 // tax: product.tax,
//                 total_amount: product.total_amount,
//             }));

//             var variantDetails = variants.map((variant) => ({
//                 order_id: order.id,
//                 product_id: variant.product_id,
//                 varient_id: variant.variant_id,
//                 total_qtn: variant.quantity,
//                 unit_price: variant.amount,
//                 sub_total_amount: variant.subTotal,
//                 coupon_code_id: variant.coupon_code_id,
//                 coupon_discount: variant.coupon_discount,
//                 additional_discount: variant.additionalDiscount,
//                 // tax: variant.tax,
//                 total_amount: variant.total_amount,
//             }));

//             var orderedVariantDetails = await OrderDetail.bulkCreate(
//                 variantDetails,
//                 { transaction }
//             );

//             var orderedProductDetails = await OrderDetail.bulkCreate(
//                 productDetails,
//                 { transaction }
//             );

//             await order.update({ where: { id: order.id, } }, { transaction });
//             // -----------------------------------------------------------

//             // If order is confirmed
//             if (data.payment_status == "Paid") {
//                 if (orderedVariantDetails.length)
//                     await this.restockVariantQty({
//                         placedOrder: order,
//                         orderDetails: orderedVariantDetails,
//                         action: "sub",
//                         remarks: "Sale",
//                         transaction,
//                     });

//                 if (orderedProductDetails.length)
//                     await this.restockProductQty({
//                         placedOrder: order,
//                         orderDetails: orderedProductDetails,
//                         action: "sub",
//                         remarks: "sale",
//                         transaction,
//                     });

//                 // CALLLING SHIPPING Order Creation API HERE...
//                 const shipmentData = await this.createShipmentOrder({
//                     order,
//                     orderedVariantDetails,
//                     orderedProductDetails,
//                     type: "Order"
//                 });

//                 await order.update({
//                     shipment_order_id: shipmentData.order_id,
//                     shipment_id: shipmentData.shipment_id,
//                     shipment_order_response: shipmentData,

//                     order_processed_date_time: new Date()
//                 }, { transaction });

//                 // Sending SMS
//                 const templateId = process.env.SMS_ORDER_PLACED_TEMPLATE_ID;
//                 await helpers.sendSMS({
//                     templateId,
//                     userId: order.user_id,
//                     variables: {
//                         var2: "name",                                 // name
//                     },
//                     shippingAddressId: order.shiping_address,
//                 });
//             }

//             // Check balance is available and Deduct wallet amount
//             if (data.wallet_deduction > 0) {
//                 const balance = await walletTransactionService.getUserBalance({
//                     userId: order.user_id,
//                 });

//                 if (balance < data.wallet_deduction) throw new Error("Insufficient wallet balance!");
//                 if (data.wallet_deduction > parseFloat(order.total_amount)) throw new Error("Wallet balance to be used can't be greater than total amount!");

//                 const walletData = {
//                     user_id: data.user_id,
//                     type: "Deduction",
//                     order_id: order.id,
//                     status: "Completed",
//                     amount: data.wallet_deduction,
//                     date: new Date(),
//                     remarks: null,
//                     created_by: "Admin",
//                 };

//                 await walletTransactionService.store(walletData, transaction);
//             }

//             await transaction.commit();
//         } catch (err) {
//             console.log("err:", err);
//             await transaction.rollback();
//             throw err;
//         }

//         // Saving invoice
//         const { invoiceBuffer, orderDetails } = await this.createInvoice(order.id, true);
//         const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + order.id + ".pdf";

//         // console.log("invoiceBuffer:", invoiceBuffer)
//         // console.log("orderDetails:", orderDetails)
//         // console.log("orderDetails:", orderDetails)

//         // console.log("orderDetails:", orderDetails);
//         await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
//         await Order.update({ invoice: invoiceFileName }, {
//             where: { id: order.id }
//         });

//         // Sending Email
//         const productDetailsForEmail = orderDetails.map((order) => {
//             // console.log("order:", order)
//             return `
//                 <tr>
//                     <td>${order.index}</td>
//                     <td>${order.description}</td>
//                     <td>₹ ${parseFloat(String(order.totalAmount).split(" ")[1].replace(",", "")) / parseFloat(order.quantity)}</td>
//                     <td>${order.quantity}</td>
//                     <td>${order.totalAmount}</td>
//                 </tr>
//             `;
//         });

//         const user = await User.findByPk(order.user_id, { attributes: ["first_name", "email"] });
//         let email = user.email;
//         if (!email) {
//             const shippingAddress = UserAddress.findByPk(order.shiping_address, { attributes: ["email"] });
//             email = shippingAddress.email;
//         }

//         const message = orderConfirmation({
//             baseUrl: process.env.WEB_BASE_URL,
//             name: user.first_name,
//             products: productDetailsForEmail,
//             subTotal: order.sub_total_amount,
//             couponDiscount: order.coupon_discount,
//             shippingCharge: order.shipping_charges,
//             totalAmount: order.total_amount,
//             paymentStatus: order.payment_status == "Paid" || order.payment_status == "paid" ? "Prepaid" : "Unpaid",
//             paymentMode: order.payment_mode,
//             orderId: order.id,
//             orderNum: order.order_no
//         });

//         helpers.sendMail({
//             to: email,
//             subject: "Order Confirmation",
//             message,
//             attachment: true,
//             buffer: invoiceBuffer,
//             fileName: "Invoice.pdf"
//         });

//         return {
//             status: true,
//             statusCode: 200,
//             message: "Order placed successfully.",
//             data: order,
//         };
//     } catch (error) {
//         console.error("Order creation error:", error);
//         return {
//             status: false,
//             statusCode: 500,
//             message:
//                 error.statusCode == 400
//                     ? error.message
//                     : "Something went - the order amount.",
//             data: [],
//         };
//     }
// };

// This order creation sets orderStatus as "Pending" and does not create shipment order for any and all orders
exports.createOrder = async (data) => {
    try {
        const variantData = data.productsAndVariants.filter(
            (pnv) => pnv.variant_id != null && pnv.variant_id != undefined
        );

        const productData = data.productsAndVariants.filter(
            (pnv) => pnv.variant_id == null || pnv.variant_id == undefined
        );

        data.variants = variantData;
        data.products = productData;

        let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await this.fetchCalculation(data);

        const prefix = "TBM";
        const lastOrder = await Order.findOne({
            order: [["id", "DESC"]],
            attributes: ["order_no"],
        });

        let newOrderNumber = 1;
        if (lastOrder && lastOrder.order_no) {
            const lastNumber = parseInt(
                lastOrder.order_no.replace(prefix, ""),
                10
            );
            newOrderNumber = lastNumber + 1;
        }

        const formattedOrderNo = `${prefix}${String(newOrderNumber).padStart(4, "0")}`;

        const transaction = await sequelize.transaction();
        try {
            const subTotalAmount = subTotal;
            const totalAmount = orderPrice + data.wallet_deduction;

            var order = await Order.create(
                {
                    order_no: formattedOrderNo,
                    user_id: data.user_id, // Check if ID is valid
                    billing_address: data.billing_address, //Check if valid
                    shiping_address: data.shipping_address, //Check if valid
                    total_itmes: products.length + variants.length,
                    source: "Admin",
                    sub_total_amount: subTotalAmount,
                    coupon_code_id_used: couponDisc.id,
                    coupon_discount: couponDisc.amount,
                    shipping_charges: shippingCharges,
                    total_amount: totalAmount,
                    payment_status: data.payment_status,
                    order_status: "pending",
                    order_type: "success",
                    supply_type: supplyType,
                    payment_mode: data.payment_mode,
                    utr_number: data.utr_number,
                    tax: totalTax
                },
                { transaction }
            );

            var productDetails = products.map((product) => ({
                order_id: order.id,
                product_id: product.product_id,
                // varient_id: product.variant_id,
                total_qtn: product.quantity,
                unit_price: product.amount,
                sub_total_amount: product.subTotal,
                coupon_code_id: product.coupon_code_id,
                coupon_discount: product.coupon_discount,
                additional_discount: product.additionalDiscount,
                // tax: product.tax,
                total_amount: product.total_amount,
            }));

            var variantDetails = variants.map((variant) => ({
                order_id: order.id,
                product_id: variant.product_id,
                varient_id: variant.variant_id,
                total_qtn: variant.quantity,
                unit_price: variant.amount,
                sub_total_amount: variant.subTotal,
                coupon_code_id: variant.coupon_code_id,
                coupon_discount: variant.coupon_discount,
                additional_discount: variant.additionalDiscount,
                // tax: variant.tax,
                total_amount: variant.total_amount,
            }));

            var orderedVariantDetails = await OrderDetail.bulkCreate(
                variantDetails,
                { transaction }
            );

            var orderedProductDetails = await OrderDetail.bulkCreate(
                productDetails,
                { transaction }
            );

            await order.update({ where: { id: order.id, } }, { transaction });
            // -----------------------------------------------------------

            // If order is confirmed
            if (data.payment_status == "Paid") {
                if (orderedVariantDetails.length)
                    await this.restockVariantQty({
                        placedOrder: order,
                        orderDetails: orderedVariantDetails,
                        action: "sub",
                        remarks: "Sale",
                        transaction,
                    });

                if (orderedProductDetails.length)
                    await this.restockProductQty({
                        placedOrder: order,
                        orderDetails: orderedProductDetails,
                        action: "sub",
                        remarks: "sale",
                        transaction,
                    });

                // CALLLING SHIPPING Order Creation API HERE...
                // const shipmentData = await this.createShipmentOrder({
                //     order,
                //     orderedVariantDetails,
                //     orderedProductDetails,
                //     type: "Order"
                // });

                // await order.update({
                //     shipment_order_id: shipmentData.order_id,
                //     shipment_id: shipmentData.shipment_id,
                //     shipment_order_response: shipmentData,

                //     order_processed_date_time: new Date()
                // }, { transaction });

            }

            // Check balance is available and Deduct wallet amount
            if (data.wallet_deduction > 0) {
                const balance = await walletTransactionService.getUserBalance({
                    userId: order.user_id,
                });

                if (balance < data.wallet_deduction) throw new Error("Insufficient wallet balance!");
                if (data.wallet_deduction > parseFloat(order.total_amount)) throw new Error("Wallet balance to be used can't be greater than total amount!");

                const walletData = {
                    user_id: data.user_id,
                    type: "Deduction",
                    order_id: order.id,
                    status: "Completed",
                    amount: data.wallet_deduction,
                    date: new Date(),
                    remarks: null,
                    created_by: "Admin",
                };

                await walletTransactionService.store(walletData, transaction);
            }

            await transaction.commit();
        } catch (err) {
            // console.log("err:", err);
            await transaction.rollback();
            throw err;
        }

        // Saving invoice
        const { invoiceBuffer, orderDetails } = await this.createInvoice(order.id, true);
        const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + order.id + ".pdf";

        // console.log("invoiceBuffer:", invoiceBuffer)
        // console.log("orderDetails:", orderDetails)
        // console.log("orderDetails:", orderDetails)

        // console.log("orderDetails:", orderDetails);
        await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
        await Order.update({ invoice: invoiceFileName }, {
            where: { id: order.id }
        });

        // Sending Email
        const productDetailsForEmail = orderDetails.map((order) => {
            // console.log("order:", order)
            return `
                <tr>
                    <td>${order.index}</td>
                    <td>${order.description}</td>
                    <td>₹ ${parseFloat(String(order.totalAmount).split(" ")[1].replace(",", "")) / parseFloat(order.quantity)}</td>
                    <td>${order.quantity}</td>
                    <td>${order.totalAmount}</td>
                </tr>
            `;
        });

        const user = await User.findByPk(order.user_id, { attributes: ["first_name", "email", "mobile_number"] });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(order.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const message = orderConfirmation({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name,
            products: productDetailsForEmail,
            subTotal: order.sub_total_amount,
            couponDiscount: order.coupon_discount,
            shippingCharge: order.shipping_charges,
            totalAmount: order.total_amount,
            paymentStatus: order.payment_status == "Paid" || order.payment_status == "paid" ? "Prepaid" : "Unpaid",
            paymentMode: order.payment_mode,
            orderId: order.id,
            orderNum: order.order_no,
            tax: order.tax
        });

        helpers.sendMail({
            to: email,
            subject: "Order Confirmation",
            message,
            attachment: true,
            buffer: invoiceBuffer,
            fileName: "Invoice.pdf"
        });

        // Sending SMS
        const smsMessage = orderPlacedMessage(user.first_name);
        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

        return {
            status: true,
            statusCode: 200,
            message: "Order placed successfully.",
            data: order,
        };
    } catch (error) {
        console.error("Order creation error:", error);
        return {
            status: false,
            statusCode: 500,
            message:
                error.statusCode == 400
                    ? error.message
                    : "Something went - the order amount.",
            data: [],
        };
    }
};

exports.confirmOrder = async ({ data, orderId }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            var placedOrder = await Order.findByPk(orderId, {
                include: {
                    model: OrderDetail,
                    attributes: ["id", "product_id", "varient_id", "total_qtn", "unit_price", "sub_total_amount"],
                    as: "order_details",
                },
                transaction,
            });

            if (!placedOrder) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };
            }

            if (placedOrder.order_status != "pending") {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Only pending orders can be confirmed!",
                    data: [],
                };
            }

            const productOrders = placedOrder.order_details.filter(order => !order.varient_id);
            const variantOrders = placedOrder.order_details.filter(order => order.varient_id);

            if (placedOrder.payment_status == "COD") {
                if (variantOrders.length) {
                    await this.restockVariantQty({
                        orderDetails: variantOrders,
                        action: "sub",
                        remarks: "Sale",
                        transaction,
                    });
                }

                if (productOrders.length) {
                    await this.restockProductQty({
                        orderDetails: productOrders,
                        action: "sub",
                        remarks: "Sale",
                        transaction,
                    });
                }
            }

            // Updating Order
            if (data.payment_status == "paid" || data.payment_status == "Paid") {
                placedOrder.utr_number = data.utr_number;

                // if (placedOrder.source != "Admin") {
                //     await helpers.capturePayment(placedOrder.utr_number);
                // }
            }

            placedOrder.payment_mode = data.payment_mode;
            placedOrder.payment_status = data.payment_status;
            placedOrder.order_status = "processing";
            placedOrder.order_processed_date_time = new Date();

            if (data.is_shipping_applicable) {
                // CALLLING SHIPPING API HERE...
                const shippingOrderData = await createShipmentOrder({
                    order: placedOrder,
                    orderedVariantDetails: variantOrders,
                    orderedProductDetails: productOrders,
                    type: "Order",
                    pickupLocation: data.pickupLocation
                });

                placedOrder.shipment_order_id = shippingOrderData.order_id,
                    placedOrder.shipment_id = shippingOrderData.shipment_id,
                    placedOrder.shipment_awb_response = shippingOrderData
            }

            // console.log("Order: ", placedOrder)
            // console.log("Order Detais: ", placedOrder.order_details[0])
            await placedOrder.save({ transaction });
            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        // Send SMS
        const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "mobile_number"], raw: true });
        const smsMessage = orderConfirmedMessage(user.first_name, placedOrder.order_no);
        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

        return {
            status: true,
            statusCode: 200,
            message: "Order confirmed successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Order creation error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 350 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.createInvoice = async (orderId, getorderDetails = false) => {
    try {
        const placedOrder = await Order.findByPk(orderId, {
            include: {
                model: OrderDetail,
                as: "order_details",
                include: [
                    {
                        model: Product,
                        as: "products",
                        attributes: ["title"],
                        include: { model: HsnCode, attributes: ["code"] },
                    },
                    {
                        model: ProductVariant,
                        attributes: ["name"],
                        as: "varients",
                    },
                    {
                        model: CouponCode,
                        attributes: ["code"]
                    }
                ],
            },
        });

        if (!placedOrder) {
            return {
                status: false,
                statusCode: 400,
                message: "Order not found!",
                data: [],
            };
        }

        const products = placedOrder.order_details.map((order, index) => {
            // const taxPercentage =
            //     (parseFloat(order.tax) /
            //         (parseFloat(order.total_amount) - parseFloat(order.tax))) *
            //     100;
            const unitPriceWithoutTax = parseFloat(order.unit_price);
            const subTotalWithoutTax = parseFloat(order.sub_total_amount);
            return {
                index: index + 1,
                description: `${order.products.title} | ${order?.varients?.name || ""}\nHSN: ${order.products.HsnCode.code}`,
                unitPrice: `₹ ${helpers.formatNumberWithCommas(unitPriceWithoutTax.toFixed(2))}`,
                quantity: order.total_qtn,
                // netAmount: `₹ ${helpers.formatNumberWithCommas(subTotalWithoutTax.toFixed(2))}`,
                // taxRate: `${taxPercentage.toFixed(2)} %`,
                taxType: order.supply_type == "Intra-State" ? "CGST + SGST" : "IGST",
                // taxAmount: `₹ ${helpers.formatNumberWithCommas(order.tax)}`,
                totalAmount: `₹ ${helpers.formatNumberWithCommas(subTotalWithoutTax)}`
            };
        });

        const rawProducts = JSON.parse(JSON.stringify(products));
        // console.log("rawProducts:", rawProducts)
        // console.log("----------------------------------------")
        // console.log("----------------------------------------")

        const billingAddress = await UserAddress.findByPk(placedOrder.billing_address, { paranoid: false, raw: true });
        const shippingAddress = placedOrder.billing_address != placedOrder.shiping_address
            ? await UserAddress.findByPk(placedOrder.shiping_address, { paranoid: false, raw: true })
            : billingAddress;

        const companyDetails = await CompanyDetail.findOne();

        // Calculate totals for footer
        const subtotal = placedOrder.order_details.reduce((sum, order) =>
            sum + (parseFloat(order.sub_total_amount) / (1 + (parseFloat(order.tax) / (parseFloat(order.total_amount) - parseFloat(order.tax)))) * 100), 0);
        const totalTax = placedOrder.tax;

        const invoiceImageUrl = process.env.AWS_URL + "/uploads/media/Splash+Screen.png";
        // const htmlTemplate = `
        //     <!DOCTYPE html>
        //     <html>
        //         <head>
        //             <title>Tax Invoice</title>
        //             <style>
        //                 body { 
        //                     font-family: Arial, sans-serif; 
        //                     margin: 0px;
        //                 }
        //                 table { 
        //                     width: 100%; 
        //                     border-collapse: collapse; 
        //                 }
        //                 th, td { 
        //                     padding: 5px; 
        //                 }
        //                 .header { 
        //                     background-color: #f2f2f2; 
        //                     padding: 10px; 
        //                 }
        //                 .bold { 
        //                     font-weight: bold; 
        //                 }
        //                 .right { 
        //                     text-align: right; 
        //                 }
        //                 .table-bordered th, .table-bordered td { 
        //                     border: 1px solid #ddd; 
        //                 }
        //                 .table-bordered thead { 
        //                     background-color: #f2f2f2; 
        //                 }
        //                 /* Prevent table row splitting across pages */
        //                 .table-bordered tbody tr { 
        //                     page-break-inside: avoid; 
        //                     page-break-after: auto; 
        //                 }
        //                 /* Style for the totals table */
        //                 .totals-table {
        //                     width: 100%;
        //                     border-collapse: collapse;
        //                     font-size: 12px;
        //                     page-break-inside: avoid;
        //                     page-break-before: auto;
        //                     margin-top: 10px;
        //                 }
        //                 .totals-table td {
        //                     border: 1px solid #ddd;
        //                     padding: 5px;
        //                 }
        //                 /* A4 page size simulation for PDF */
        //                 @page {
        //                     size: A4;
        //                     margin: 5mm;
        //                 }
        //                 @media print {
        //                     body {
        //                         margin: 0;
        //                     }
        //                     .no-print {
        //                         display: none;
        //                     }
        //                     /* Prevent thead from repeating on every page */
        //                     .table-bordered thead {
        //                         display: table-row-group; /* Treat thead as regular rows to prevent repetition */
        //                     }
        //                     /* Ensure totals table stays intact and appears only at the end */
        //                     .totals-table {
        //                         page-break-before: auto;
        //                         page-break-inside: avoid;
        //                     }
        //                 }
        //             </style>
        //         </head>
        //         <body>
        //             <table>
        //                 <tr>
        //                     <td class="header">
        //                         <table style="font-size: 13px;">
        //                             <tr>
        //                                 <td class="bold" style="font-size: 24px; vertical-align:top color: #333;"><img style="max-width:200px" src="${invoiceImageUrl}" ></td>
        //                                 <td class="right" style="font-size: 14px; color: #333;">Tax Invoice/Bill of Supply/Cash Memo
        //                                     <p class="right" style="font-size: 13px; color: #666; margin:0">(Original for Recipient)</p>
        //                                 </td>
        //                             </tr>

        //                         </table>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding: 10px 0;">
        //                         <table style="font-size:12px">
        //                             <tr>
        //                                 <td style="width: 50%; vertical-align: top;">
        //                                     <p class="bold" style="margin-bottom: 5px;">Sold By:</p>
        //                                     <p style="margin: 0;">${companyDetails.name}</p>
        //                                     <p style="margin: 0;">${companyDetails.address}</p>
        //                                     <p style="margin: 0;">${companyDetails.city}, ${companyDetails.state} ${companyDetails.pin} IN</p>
        //                                     <p style="margin: 0;">PAN No: ${companyDetails.pan}</p>
        //                                     <p style="margin: 0;">GST Registration No: ${companyDetails.gstin}</p>
        //                                 </td>
        //                                 <td style="width: 50%; vertical-align: top;">
        //                                     <table style="width:100%; margin-top:10px">
        //                                         <tr><td class="right" style="padding-bottom: 0px; "><strong>Order Number:</strong> ${placedOrder.order_no}</td></tr>
        //                                         <tr><td class="right" style="padding-bottom: 0px; "><strong>Order Date:</strong> ${new Date(placedOrder.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>
        //                                         <tr><td class="right" style="padding-bottom: 0px; "><strong>Invoice Number:</strong> TBM-${orderId}</td></tr>
        //                                         <tr><td class="right" style="padding-bottom: 0px; "><strong>Invoice Date:</strong> ${new Date(placedOrder.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>
        //                                     </table>
        //                                 </td>
        //                             </tr>
        //                         </table>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding: 0px; font-size:12px">
        //                         <table style="width:100%;font-size:12px">
        //                             <tr>
        //                                 <td style="width: 50%; vertical-align: top;">
        //                                     <p class="bold" style="margin-bottom: 5px;">Billing Address:</p>
        //                                     <p style="margin: 0;">${billingAddress.first_name} ${billingAddress.last_name}</p>
        //                                     <p style="margin: 0;">${billingAddress.aportment}, ${billingAddress.address}</p>
        //                                     <p style="margin: 0;">${billingAddress.city}, ${billingAddress.state}, ${billingAddress.pincode} IN</p>
        //                                     <p style="margin: 0;">Place of supply: ${billingAddress.state}</p>
        //                                 </td>
        //                                 <td style="width: 50%; vertical-align: top; text-align:right">
        //                                     <p class="bold" style="margin-bottom: 5px;">Shipping Address:</p>
        //                                     <p style="margin: 0;">${shippingAddress.first_name} ${shippingAddress.last_name}</p>
        //                                     <p style="margin: 0;">${shippingAddress.aportment}, ${shippingAddress.address}</p>
        //                                     <p style="margin: 0;">${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.pincode} IN</p>
        //                                     <p style="margin: 0;">Place of delivery: ${shippingAddress.state}</p>
        //                                 </td>
        //                             </tr>
        //                         </table>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding:10px 0px;">
        //                         <table class="table-bordered" style="font-size: 11px;">
        //                             <thead>
        //                                 <tr>
        //                                     <th style="text-align: left;">S.No.</th>
        //                                     <th style="text-align: left; width: 160px;">Description</th>
        //                                     <th style="text-align: right;">Unit Price</th>
        //                                     <th style="text-align: right;">Qty</th>
        //                                     <th style="text-align: right;">Net Amount</th>
        //                                     <th style="text-align: right;">Taxes</th>
        //                                     <th style="text-align: right;">Tax Amount</th>
        //                                     <th style="text-align: right;">Total Amount</th>
        //                                 </tr>
        //                             </thead>
        //                             <tbody>
        //                                 ${products.map(p => `
        //                                     <tr>
        //                                         <td>${p.index}</td>
        //                                         <td>${p.description}</td>
        //                                         <td style="text-align: right;">${p.unitPrice}</td>
        //                                         <td style="text-align: right;">${p.quantity}</td>
        //                                         <td style="text-align: right;">${p.netAmount}</td>
        //                                         <td style="text-align: right;">${p.taxType}<br>(${p.taxRate})</td>
        //                                         <td style="text-align: right;">${p.taxAmount}</td>
        //                                         <td style="text-align: right;">${p.totalAmount}</td>
        //                                     </tr>
        //                                 `).join('')}
        //                             </tbody>
        //                         </table>
        //                         <table class="totals-table">
        //                             <tbody>
        //                                 <tr>
        //                                     <td   style="text-align:right;">
        //                                         <p style="margin:5px 0">Subtotal</p>
        //                                         ${
        //                                             placedOrder?.coupon_discount ? 
        //                                             `<p style="margin:5px 0">Coupon Discount ${placedOrder?.CouponCode?.code || "-"}</p>`
        //                                             : ``
        //                                         }
        //                                         <p style="margin:5px 0">Shipping</p>
        //                                         <p style="margin:5px 0">Taxes(Inclusive) - ${products[0].taxType}</p>
        //                                     </td>
        //                                     <td style="text-align:right; width:140px">
        //                                         <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder.sub_total_amount)}</p>
        //                                         ${
        //                                             placedOrder?.coupon_discount ?
        //                                             `<p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder?.coupon_discount || "-")}</p>`
        //                                             : ``
        //                                         }
        //                                         <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder.shipping_charges)}</p>
        //                                         <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(totalTax.toFixed(2))}</p>
        //                                     </td>
        //                                 </tr>
        //                                 <tr>
        //                                     <td   class="bold" style="text-align: right;">TOTAL:</td>
        //                                     <td class="bold" style="text-align: right;">₹${helpers.formatNumberWithCommas(placedOrder.total_amount)}</td>
        //                                 </tr>
        //                             </tbody>
        //                         </table>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding: 0px; font-size:12px">
        //                         <p class="bold" style="margin-bottom: 5px;">Amount in Words:</p>
        //                         <p style="margin: 0;">${helpers.numberToCurrencyWords(Number(placedOrder.total_amount))}</p>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding: 10px 0; font-size:12px">
        //                         <table class="table-bordered">
        //                             <thead>
        //                                 <tr>
        //                                     <th style="text-align: left;">Payment Transaction ID:</th>
        //                                     <th style="text-align: left;">Date & Time:</th>
        //                                     <th style="text-align: left;">Invoice Value:</th>
        //                                     <th style="text-align: left;">Mode of Payment:</th>
        //                                 </tr>
        //                             </thead>
        //                             <tbody>
        //                                 <tr>
        //                                     <td>${placedOrder.utr_number || 'N/A'}</td>
        //                                     <td>${new Date(placedOrder.created_at).toLocaleString('en-US', {
        //                                         weekday: 'short',
        //                                         month: 'short',
        //                                         day: '2-digit',
        //                                         year: 'numeric',
        //                                         hour: '2-digit',
        //                                         minute: '2-digit',
        //                                         second: '2-digit'
        //                                     })}</td>
        //                                     <td>₹${helpers.formatNumberWithCommas(placedOrder.total_amount)}</td>
        //                                     <td style="text-transform: capitalize";>${placedOrder.payment_mode}</td>
        //                                 </tr>
        //                             </tbody>
        //                         </table>
        //                     </td>
        //                 </tr>
        //                 <tr>
        //                     <td style="padding: 0px; font-size:12px; text-align: center; color: #777;">
        //                         <p>Thank you for your business!</p>
        //                     </td>
        //                 </tr>
        //             </table>
        //         </body>
        //     </html>
        // `;

        // Convert HTML to PDF buffer using Puppeteer

        const htmlTemplate = `
            <!DOCTYPE html>
            <html>
                <head>
                    <title>Tax Invoice</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            margin: 0px;
                        }
                        table { 
                            width: 100%; 
                            border-collapse: collapse; 
                        }
                        th, td { 
                            padding: 5px; 
                        }
                        .header { 
                            background-color: #f2f2f2; 
                            padding: 10px; 
                        }
                        .bold { 
                            font-weight: bold; 
                        }
                        .right { 
                            text-align: right; 
                        }
                        .table-bordered th, .table-bordered td { 
                            border: 1px solid #ddd; 
                        }
                        .table-bordered thead { 
                            background-color: #f2f2f2; 
                        }
                        /* Prevent table row splitting across pages */
                        .table-bordered tbody tr { 
                            page-break-inside: avoid; 
                            page-break-after: auto; 
                        }
                        /* Style for the totals table */
                        .totals-table {
                            width: 100%;
                            border-collapse: collapse;
                            font-size: 12px;
                            page-break-inside: avoid;
                            page-break-before: auto;
                            margin-top: 10px;
                        }
                        .totals-table td {
                            border: 1px solid #ddd;
                            padding: 5px;
                        }
                        /* A4 page size simulation for PDF */
                        @page {
                            size: A4;
                            margin: 5mm;
                        }
                        @media print {
                            body {
                                margin: 0;
                            }
                            .no-print {
                                display: none;
                            }
                            /* Prevent thead from repeating on every page */
                            .table-bordered thead {
                                display: table-row-group; /* Treat thead as regular rows to prevent repetition */
                            }
                            /* Ensure totals table stays intact and appears only at the end */
                            .totals-table {
                                page-break-before: auto;
                                page-break-inside: avoid;
                            }
                        }
                    </style>
                </head>
                <body>
                    <table>
                        <tr>
                            <td class="header">
                                <table style="font-size: 13px;">
                                    <tr>
                                        <td class="bold" style="font-size: 24px; vertical-align:top color: #333;"><img style="max-width:200px" src="${invoiceImageUrl}" ></td>
                                        <td class="right" style="font-size: 14px; color: #333;">Tax Invoice
                                            <p class="right" style="font-size: 13px; color: #666; margin:0">(Original for Recipient)</p>
                                        </td>
                                    </tr>
                                    
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 10px 0;">
                                <table style="font-size:12px">
                                    <tr>
                                        <td style="width: 50%; vertical-align: top;">
                                            <p class="bold" style="margin-bottom: 5px;">Sold By:</p>
                                            <p style="margin: 0;">${companyDetails.name}</p>
                                            <p style="margin: 0;">${String(companyDetails.address).split(", ")[0] + String(companyDetails.address).split(", ")[1]}</p>
                                            <p style="margin: 0;">${String(companyDetails.address).split(", ")[2] + ", " + String(companyDetails.address).split(",")[3]}</p>
                                            <p style="margin: 0;">${companyDetails.city}, ${companyDetails.state} ${companyDetails.pin} IN</p>
                                            <p style="margin: 0;">PAN No: ${companyDetails.pan}</p>
                                            <p style="margin: 0;">GST Registration No: ${companyDetails.gstin}</p>
                                        </td>
                                        <td style="width: 50%; vertical-align: top;">
                                            <table style="width:100%; margin-top:10px">
                                                <tr><td class="right" style="padding-bottom: 0px; "><strong>Order Number:</strong> ${placedOrder.order_no}</td></tr>
                                                <tr><td class="right" style="padding-bottom: 0px; "><strong>Order Date:</strong> ${new Date(placedOrder.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>
                                                <tr><td class="right" style="padding-bottom: 0px; "><strong>Invoice Number:</strong> TBM-${orderId}</td></tr>
                                                <tr><td class="right" style="padding-bottom: 0px; "><strong>Invoice Date:</strong> ${new Date(placedOrder.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td></tr>
                                            </table>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 0px; font-size:12px">
                                <table style="width:100%;font-size:12px">
                                    <tr>
                                        <td style="width: 50%; vertical-align: top;">
                                            <p class="bold" style="margin-bottom: 5px;">Billing Address:</p>
                                            <p style="margin: 0;">${billingAddress.first_name} ${billingAddress.last_name}</p>
                                            <p style="margin: 0;">${billingAddress.aportment}, ${billingAddress.address}</p>
                                            <p style="margin: 0;">${billingAddress.city}, ${billingAddress.state}, ${billingAddress.pincode} IN</p>
                                            <p style="margin: 0;">Place of supply: ${billingAddress.state}</p>
                                        </td>
                                        <td style="width: 50%; vertical-align: top; text-align:right">
                                            <p class="bold" style="margin-bottom: 5px;">Shipping Address:</p>
                                            <p style="margin: 0;">${shippingAddress.first_name} ${shippingAddress.last_name}</p>
                                            <p style="margin: 0;">${shippingAddress.aportment}, ${shippingAddress.address}</p>
                                            <p style="margin: 0;">${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.pincode} IN</p>
                                            <p style="margin: 0;">Place of delivery: ${shippingAddress.state}</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding:10px 0px;">
                                <table class="table-bordered" style="font-size: 11px;">
                                    <thead>
                                        <tr>
                                            <th style="text-align: left;">S.No.</th>
                                            <th style="text-align: left; width: 350px;">Description</th>
                                            <th style="text-align: right;">Unit Price</th>
                                            <th style="text-align: right;">Qty</th>
                                            <th style="text-align: right;">Total Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${products.map(p => `
                                            <tr>
                                                <td>${p.index}</td>
                                                <td>${p.description}</td>
                                                <td style="text-align: right;">${p.unitPrice}</td>
                                                <td style="text-align: right;">${p.quantity}</td>
                                                <td style="text-align: right;">${p.totalAmount}</td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                                <table class="totals-table">
                                    <tbody>
                                        <tr>
                                            <td   style="text-align:right;">
                                                <p style="margin:5px 0">Subtotal</p>
                                                ${placedOrder?.coupon_discount ?
                `<p style="margin:5px 0">Coupon Discount ${placedOrder?.CouponCode?.code || "-"}</p>`
                : ``
            }
                                                <p style="margin:5px 0">Taxes - ${products[0].taxType}</p>
                                                <p style="margin:5px 0">Shipping Charges</p>
                                            </td>
                                            <td style="text-align:right; width:140px">
                                                <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder.sub_total_amount)}</p>
                                                ${placedOrder?.coupon_discount ?
                `<p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder?.coupon_discount || "-")}</p>`
                : ``
            }
                                                <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(totalTax)}</p>
                                                <p style="margin:5px 0">₹${helpers.formatNumberWithCommas(placedOrder.shipping_charges)}</p>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td   class="bold" style="text-align: right;">TOTAL:</td>
                                            <td class="bold" style="text-align: right;">₹${helpers.formatNumberWithCommas(placedOrder.total_amount)}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 0px; font-size:12px">
                                <p class="bold" style="margin-bottom: 5px;">Amount in Words:</p>
                                <p style="margin: 0;">${helpers.numberToCurrencyWords(Number(placedOrder.total_amount))}</p>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 10px 0; font-size:12px">
                                <table class="table-bordered">
                                    <thead>
                                        <tr>
                                            <th style="text-align: left;">Payment Transaction ID:</th>
                                            <th style="text-align: left;">Date & Time:</th>
                                            <th style="text-align: left;">Invoice Value:</th>
                                            <th style="text-align: left;">Mode of Payment:</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>${placedOrder.utr_number || 'N/A'}</td>
                                            <td>${new Date(placedOrder.created_at).toLocaleString('en-US', {
                weekday: 'short',
                month: 'short',
                day: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            })}</td>
                                            <td>₹${helpers.formatNumberWithCommas(placedOrder.total_amount)}</td>
                                            <td style="text-transform: capitalize";>${placedOrder.payment_mode}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 0px; font-size:12px; text-align: center; color: #777;">
                                <p>Thank you for your business!</p>
                            </td>
                        </tr>
                    </table>
                </body>
            </html>
        `;

        const invoiceBufferPromise = new Promise(async (resolve, reject) => {
            try {
                const browser = await puppeteer.launch({
                    headless: "new",
                    args: ['--no-sandbox', '--disable-setuid-sandbox'] // For production environments
                });
                const page = await browser.newPage();
                await page.setContent(htmlTemplate, { waitUntil: 'networkidle0' });
                const buffer = await page.pdf({
                    format: 'A4',
                    printBackground: true,
                    margin: { top: '10mm', right: '10mm', bottom: '10mm', left: '10mm' }
                });
                await browser.close();
                resolve(buffer);
            } catch (err) {
                reject(err);
            }
        });

        const invoiceBuffer = await invoiceBufferPromise;

        if (getorderDetails) {
            return {
                invoiceBuffer,
                orderDetails: rawProducts,
            };
        }

        return invoiceBuffer;

    } catch (error) {
        console.error("Order Invoice creation error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 350 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.cancelOrder = async ({ data, orderId }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            // console.log("Running");
            const placedOrder = await Order.findByPk(orderId, {
                include: {
                    model: OrderDetail,
                    attributes: ["id", "varient_id", "total_qtn"],
                    as: "order_details",
                },
                transaction,
            });
            // console.log("Running", placedOrder);

            if (!placedOrder) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };
            }
            // console.log("Running1");

            if (
                ![
                    "pending",
                    "processing",
                ].includes(placedOrder.order_status)
            ) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Only Pending and Processing orders can be cancelled!",
                    data: [],
                };
            }
            // console.log("Running2");

            if (placedOrder.order_status == "pending") {
                // change order_status and update cancellation_reason
                placedOrder.order_status = "cancelled";
                placedOrder.cancellation_reason = data.cancellationReason;
                placedOrder.other_cancellation_reason = data.otherCancellationReason;
                placedOrder.cancellation_date_time = new Date();

                placedOrder.save({ transaction });
            }
            // console.log("Running3");

            if (placedOrder.order_status == "processing") {
                if (
                    data.refundType != "Wallet" &&
                    data.refundType != "Original Source"
                )
                    return {
                        status: false,
                        statusCode: 400,
                        message: "Refund type must be provided!",
                        data: {},
                    };

                // change order_status and update cancellation_reason
                placedOrder.order_status = "cancelled";
                placedOrder.cancellation_reason = data.cancellationReason;
                placedOrder.other_cancellation_reason = data.otherCancellationReason;
                placedOrder.cancellation_date_time = new Date();
                // -----------------PENDING----------------------

                if (placedOrder.payment_status == "paid") {
                    const refundData = {
                        order_id: orderId,
                        mode_of_refund: data.refundType,
                        reason: data.cancellationReason,
                        other_reason: data.otherCancellationReason || null,
                        remarks: data.remarks || null,
                        status: data.refundType == "Wallet"
                            ? "Complete"
                            : "Pending",
                        request_date_time: new Date(),
                        amount: placedOrder.total_amount,
                        source: "Admin",
                    };

                    const refund = await Refund.create(refundData, {
                        transaction,
                    });

                    placedOrder.is_refunded = 1;

                    if (data.refundType == "Wallet") {
                        // Full refund in wallet
                        const walletData = {
                            user_id: placedOrder.user_id,
                            type: "Refund",
                            order_id: placedOrder.id,
                            status: "Completed",
                            amount: parseFloat(placedOrder.total_amount),
                            date: new Date(),
                            refund_id: refund.id,
                            created_by: "Admin",
                        };

                        await walletTransactionService.store(walletData, transaction);

                    } else {
                        // Refund to wallet if any amount was deducted from wallet
                        const walletUsed = await WalletTransaction.findOne({
                            where: {
                                order_id: placedOrder.id,
                                type: "Deduction",
                            },
                            attributes: ["amount"],
                            raw: true,
                        });

                        // let onlineReturnAmount = parseFloat( placedOrder.total_amount );
                        if (walletUsed) {
                            const data = {
                                user_id: placedOrder.user_id,
                                type: "Refund",
                                order_id: placedOrder.id,
                                status: "Completed",
                                amount: parseFloat(walletUsed.amount),
                                date: new Date(),
                                created_by: "Admin",
                            };

                            await walletTransactionService.store(data, transaction);
                        }

                        // Razorpay for remaining amount (onlineReturnAmount)
                        await helpers.refundPayment(placedOrder.utr_number);
                    }
                }

                // restock qty
                const productOrders = placedOrder.order_details.filter(order => !order.varient_id);
                const variantOrders = placedOrder.order_details.filter(order => order.varient_id);

                if (variantOrders.length) {
                    await this.restockVariantQty({
                        orderDetails: variantOrders,
                        action: "add",
                        remarks: "Order Cancelled",
                        transaction,
                    });
                }

                if (productOrders.length) {
                    await this.restockProductQty({
                        orderDetails: productOrders,
                        action: "add",
                        remarks: "Order Cancelled",
                        transaction,
                    });
                }

                // If shipment is created, cancel it by calling cancellation shipping API

                await cancelShipmentOrder({ shipmentOrderId: placedOrder.shipment_order_id });

                await placedOrder.save({ transaction });
            }
            // console.log("Running4");

            const refundSettings = await ReturnSetting.findOne({ attributes: ["max_days_for_refund"], raw: true });

            const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "email", "mobile_number"] });
            let email = user.email;
            if (!email) {
                const shippingAddress = UserAddress.findByPk(placedOrder.shiping_address, { attributes: ["email"], paranoid: false });
                email = shippingAddress.email;
            }

            // console.log("Email Sent")

            await placedOrder.save({ transaction });
            await transaction.commit();

            const message = orderCancellation({
                baseUrl: process.env.WEB_BASE_URL,
                name: user.first_name || "",
                orderId,
                refundDays: refundSettings.max_days_for_refund,
                orderNum: placedOrder.order_no
            });

            helpers.sendMail({
                to: email,
                subject: "Order Cancellation",
                message,
            });
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Order cancelled successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Order cancellation error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};

exports.rejectOrder = async ({ data, orderId }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            // console.log("Running");
            const placedOrder = await Order.findByPk(orderId, {
                include: {
                    model: OrderDetail,
                    attributes: ["id", "varient_id", "total_qtn"],
                    as: "order_details",
                },
                transaction,
            });
            // console.log("Running", placedOrder);

            if (!placedOrder) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };
            }
            // console.log("Running1");

            if (
                !["pending"].includes(placedOrder.order_status)
            ) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Only Pending orders can be Rejected!",
                    data: [],
                };
            }
            // console.log("Running2");

            if (placedOrder.order_status == "pending") {
                placedOrder.order_status = "Rejected";
                placedOrder.rejection_reason = data.rejectionReason;
                placedOrder.other_rejection_reason = data.otherRejectReason;
                placedOrder.rejection_date_time = new Date();

                placedOrder.save({ transaction });
            }
            // console.log("Running3");
            const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "email", "mobile_number"] });
            let email = user.email;
            if (!email) {
                const shippingAddress = UserAddress.findByPk(placedOrder.shiping_address, { attributes: ["email"], paranoid: false });
                email = shippingAddress.email;
            }

            const message = orderRejection({
                baseUrl: process.env.WEB_BASE_URL,
                name: user.first_name || "",
                reason: data.rejectionReason != 'Other' ? data.rejectionReason : data.otherRejectReason,
                orderNum: placedOrder.order_no
            });

            helpers.sendMail({
                to: email,
                subject: "Order Rejection",
                message,
            });

            // Send SMS
            const smsMessage = orderRejectedMessage(
                user.first_name,
                placedOrder.order_no,
                data.rejectionReason != 'Other' ? data.rejectionReason : data.otherRejectReason
            );
            await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

            // console.log("Email Sent")

            await placedOrder.save({ transaction });
            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Order Rejected successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Order Rejection error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};

exports.confirmPickup = async ({ orderId }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            const placedOrder = await Order.findByPk(orderId, { attributes: ["id", "shipment_id", "order_status", "awb_code", "shipment_awb_response"], transaction });

            if (!placedOrder) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };
            }

            if (placedOrder.order_status != "processing") {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Only confirmed orders can be confirmed for pickup!",
                    data: [],
                };
            }

            const awbData = await createAWB({ shipmentId: placedOrder.shipment_id });

            placedOrder.awb_code = awbData.response.data.awb_code;
            placedOrder.shipment_awb_response = awbData;
            placedOrder.courier_company_id = awbData.response.data.courier_company_id;
            placedOrder.courier_name = awbData.response.data.courier_name;

            await placedOrder.save({ transaction });
            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Shipment pickup confirmed successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Shipment pickup creation error:", error);
        // console.log("error.statusCode:", error.statusCode)
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 350 ? error.message : "Something went wrong!",
            data: [],
        };
    }
};

exports.trackDelivery = async ({ data }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            const placedOrder = await Order.findOne({
                where: { awb_code: data.awb },
                attributes: ["id", "shipment_id", "order_status", "awb_code"],
                transaction
            });

            if (placedOrder) {

                if (data.shipment_status == "Shipped") {
                    placedOrder.order_status = "shipped";
                }

                if (data.shipment_status == "Delivered") {
                    placedOrder.order_status = "delivered";
                }

                if (data.shipment_status == "RTO Delivered") {
                    const orderDetails = await placedOrder.getOrder_details();
                    console.log(orderDetails);

                    // restock qty
                    const productOrders = orderDetails.filter(order => !order.varient_id);
                    const variantOrders = orderDetails.filter(order => order.varient_id);

                    if (variantOrders.length) {
                        await this.restockVariantQty({
                            orderDetails: variantOrders,
                            action: "add",
                            remarks: "RTO Delivered",
                            transaction,
                        });
                    }

                    if (productOrders.length) {
                        await this.restockProductQty({
                            orderDetails: productOrders,
                            action: "add",
                            remarks: "RTO Delivered",
                            transaction,
                        });
                    }
                }

                placedOrder.delivery_status = data.shipment_status;
                placedOrder.delivery_scans = data.scans;

                await placedOrder.save();
                await transaction.commit();

                return {
                    status: true,
                    statusCode: 200,
                    message: "Shipment tracking recorded successfully.",
                    data: {},
                };
            }

            const placedReturn = await Return.findOne({
                where: { awb_code: data.awb },
                attributes: ["id", "shipment_id", "shipment_status", "awb_code"],
                transaction
            });

            if (!placedReturn) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };
            }

            if (data.shipment_status == "Shipped") {
                placedReturn.shipment_status = "Picked";
            }

            if (data.shipment_status == "Delivered") {
                placedReturn.shipment_status = "Returned";
            }

            placedReturn.delivery_status = data.shipment_status;
            placedReturn.delivery_scans = data.scans;

            await placedReturn.save();
            await transaction.commit();

            return {
                status: true,
                statusCode: 200,
                message: "Shipment tracking recorded successfully.",
                data: {},
            };

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    } catch (error) {
        console.error("Shipment tracking recording error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};

exports.trackDeliveryManual = async ({ id, type }) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            if (type == "Order") {
                const placedOrder = await Order.findOne({
                    where: { id },
                    attributes: ["id", "shipment_id", "order_status", "awb_code", "order_no", "courier_name", "user_id", "shiping_address"],
                    transaction
                });

                if (!placedOrder) return {
                    status: false,
                    statusCode: 400,
                    message: "Order not found!",
                    data: [],
                };

                if (!placedOrder.awb_code) return {
                    status: true,
                    statusCode: 200,
                    message: "Shipment not created!",
                    data: [],
                };
                // console.log(placedOrder.awb_code,"^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^")

                let data;
                try {
                    data = await trackShipment({ awb_code: placedOrder.awb_code });
                    if (data?.tracking_data?.error) {
                        return {
                            status: true,
                            statusCode: 200,
                            message: data?.tracking_data?.error,
                            data: { data },
                        };
                    }
                } catch (err) {
                    return {
                        status: true,
                        statusCode: 200,
                        message: "Shipment API Error!",
                        data: { error: true, message: err.message },
                    };
                }

                if (data.tracking_data?.shipment_track[0]?.current_status == "Shipped") {
                    // Send Email
                    if (placedOrder.order_status != "shipped") {
                        await sendOrderStatusEmail({
                            status: "Shipped",
                            orderNum: placedOrder.order_no,
                            orderId: placedOrder.id,
                            userId: placedOrder.user_id,
                            shippingAddressId: placedOrder.shiping_address,
                            subject: "Order Shipped!",
                            courierName: String(placedOrder.courier_name).split(" ")[0]
                        });

                        // Send SMS
                        const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "mobile_number"], raw: true });
                        const smsMessage = orderShippedMessage(user.first_name, placedOrder.order_no);
                        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });
                    }

                    placedOrder.order_status = "shipped";
                }

                if (data.tracking_data?.shipment_track[0]?.current_status == "Delivered" && placedOrder.order_status != "returned") {
                    // Sending sms and email when the order is delivered and status is changed for the first time
                    if (placedOrder.order_status != "delivered") {
                        placedOrder.delivery_date = new Date();

                        // Send Email
                        await sendOrderStatusEmail({
                            status: "Delivered",
                            orderNum: placedOrder.order_no,
                            orderId: placedOrder.id,
                            userId: placedOrder.user_id,
                            shippingAddressId: placedOrder.shiping_address,
                            subject: "Order Delivered!"
                        });

                        const user = await User.findByPk(placedOrder.user_id, { attributes: ["first_name", "last_name", "mobile_number"], raw: true });

                        // Send SMS
                        const smsMessage = orderDeliveredMessage(user.first_name, placedOrder.order_no);
                        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

                        // Send SMS to Admin
                        const adminSmsMessage = orderDeliveredAdminMessage(user.first_name, placedOrder.order_no);
                        await helpers.sendSMS({ phone: "9218014944", message: adminSmsMessage });
                    }

                    placedOrder.order_status = "delivered";
                }

                if (data.tracking_data?.shipment_track[0]?.current_status == "RTO Delivered") {
                    const orderDetails = await placedOrder.getOrder_details();
                    // console.log(orderDetails);

                    // restock qty
                    const productOrders = orderDetails.filter(order => !order.varient_id);
                    const variantOrders = orderDetails.filter(order => order.varient_id);

                    if (variantOrders.length) {
                        await this.restockVariantQty({
                            orderDetails: variantOrders,
                            action: "add",
                            remarks: "RTO Delivered",
                            transaction,
                        });
                    }

                    if (productOrders.length) {
                        await this.restockProductQty({
                            orderDetails: productOrders,
                            action: "add",
                            remarks: "RTO Delivered",
                            transaction,
                        });
                    }
                }

                placedOrder.delivery_status = data.tracking_data?.shipment_track[0]?.current_status;
                placedOrder.delivery_scans = data.tracking_data?.shipment_status?.shipment_track_activities;

                await placedOrder.save({ transaction });
                await transaction.commit();

                return {
                    status: true,
                    statusCode: 200,
                    message: "Shipment tracking fetched successfully.",
                    data: { data },
                }
            }

            // Return (Reverse Order)
            const placedReturn = await Return.findOne({
                where: { id },
                attributes: ["id", "order_id", "shipment_id", "shipment_status", "awb_code"],
                include: { model: Order },
                transaction
            });

            if (!placedReturn) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Return not found!",
                    data: [],
                };
            }

            const data = await trackShipment({ awb_code: placedReturn.awb_code });
            // console.log("ata?.tracking_data?.error:", data?.tracking_data?.error)
            if (data?.tracking_data?.error) {
                return {
                    status: true,
                    statusCode: 200,
                    message: data?.tracking_data?.error,
                    data: { data },
                };
            }

            if (data.tracking_data?.shipment_track[0]?.current_status == "Shipped") {
                if (placedReturn.shipment_status != "Picked") {
                    // Send SMS
                    const user = await User.findByPk(placedReturn.order.user_id, { attributes: ["first_name", "mobile_number"], raw: true });
                    const smsMessage = returnPickedUpMessage(user.first_name, placedReturn.order.order_no);
                    await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });
                }
                placedReturn.shipment_status = "Picked";
            }

            if (data.tracking_data?.shipment_track[0]?.current_status == "Delivered") {
                placedReturn.shipment_status = "Returned";

                // Restocking Items on return
                const order = await placedReturn.getOrder();
                const orderDetails = await order?.getOrder_details();
                // console.log(orderDetails);

                // restock qty
                const productOrders = orderDetails.filter(order => !order.varient_id);
                const variantOrders = orderDetails.filter(order => order.varient_id);

                if (variantOrders.length) {
                    await this.restockVariantQty({
                        orderDetails: variantOrders,
                        action: "add",
                        remarks: "Order Return",
                        transaction,
                    });
                }

                if (productOrders.length) {
                    await this.restockProductQty({
                        orderDetails: productOrders,
                        action: "add",
                        remarks: "Order Return",
                        transaction,
                    });
                }
            }

            placedReturn.delivery_status = data.tracking_data?.shipment_track[0]?.current_status;
            placedReturn.delivery_scans = data.tracking_data?.shipment_status?.shipment_track_activities;

            await placedReturn.save({ transaction });
            await transaction.commit();

            // console.log("placedReturn:", placedReturn)
            // console.log("data.tracking_data?.shipment_status?.shipment_track:", data.tracking_data?.shipment_status?.shipment_track)


            return {
                status: true,
                statusCode: 200,
                message: "Shipment tracking fetched successfully.",
                data: { data },
            };

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    } catch (error) {
        console.error("Shipment tracking recording error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};

exports.checkShippingServiceAvailability = async ({ userAddressId, warehouseId, cod, products, userPin }) => {
    try {
        if (!userAddressId && !userPin) {
            throw new Error("Either User Address or Pin Code is required!")
        }

        if (userAddressId) {
            const userAddress = await UserAddress.findByPk(userAddressId, { attributes: ["pincode"], raw: true, paranoid: false });
            if (!userAddress) throw new Error("Invalid address!")

            userPin = userAddress.pincode;
        }

        const whereClause = warehouseId ? { where: { id: warehouseId } } : {};
        const warehouse = await Warehouse.findOne({ attributes: ["pin"], raw: true });


        const productIds = products.map(prod => prod.product_id);
        productsFromModel = await Product.findAll({
            where: { id: productIds },
            attributes: ["id", "weight", "weight_unit"],
            raw: true
        });

        let totalWeight = 0;

        productsFromModel.forEach((product, index) => {
            const weight = product.weight_unit == "gm" ? Number(product.weight) / 1000 : Number(product.weight);
            totalWeight += weight * Number(products[index].quantity);
        });

        const data = await checkServiceability({
            pickupPincode: warehouse.pin,
            deliveryPincode: userPin,
            cod,
            weight: totalWeight
        });

        return {
            status: true,
            statusCode: 200,
            message: "Shipment serviceability fetched successfully.",
            data: { data },
        };
    } catch (error) {
        console.error("Shipment tracking recording error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: [],
        };
    }
};

exports.fetchPrices = async ({ data }) => {
    try {
        const variantData = data.productsAndVariants.filter(
            (pnv) => pnv.variant_id != null && pnv.variant_id != undefined
        );
        const productData = data.productsAndVariants.filter(
            (pnv) => pnv.variant_id == null || pnv.variant_id == undefined
        );
        data.variants = variantData;
        data.products = productData;

        const {
            subTotal,
            shippingCharges,
            totalTax,
            couponDisc: couponDiscount,
            addDiscountAmount,
            orderPrice,
        } = await this.fetchCalculation(data);

        return {
            status: true,
            statusCode: 200,
            message: "Calculations fetched successfully.",
            data: {
                subTotal: subTotal.toFixed(2),
                shippingCharges: shippingCharges?.toFixed(2),
                totalTax: totalTax.toFixed(2),
                couponDiscount: couponDiscount,
                addDiscountAmount: addDiscountAmount?.toFixed(2),
                walletAmount: data.wallet_deduction,
                orderPrice: orderPrice.toFixed(2),
            },
        };
    } catch (error) {
        console.error("Order calculation error:", error);
        return {
            status: false,
            statusCode: error.statusCode || 500,
            message:
                error.statusCode >= 400 && error.statusCode <= 430
                    ? error.message
                    : "Something went wrong while - calculating the order amount.",
            data: [],
        };
    }
};

exports.salesReport = async ({ page, pageSize, fromDate, toDate, order_status }) => {
    try {
        // Filter for paginated results
        let filterData = {};
        let dateFilter = helpers.dateFilterFun(fromDate, toDate);
        filterData = { ...dateFilter };

        if (order_status) {
            statusData = ["Pending", "Processing", "Processing", "Cancelled", "Delivered"];
            if (statusData.includes(order_status)) {
                filterData = { ...filterData, order_status: order_status };
            }
            else {
                filterData = { ...filterData, source: order_status };
            }


        }

        // Get paginated orders
        const { rows: orders, count } = await Order.findAndCountAll({
            where: {
                ...filterData,
            },
            attributes: [
                "id",
                "order_no",
                "created_at",
                "source",
                "total_amount",
                "order_status",
                "payment_status",
                "payment_mode",
            ],
            include: [
                {
                    model: OrderDetail,
                    attributes: ["product_id", "total_qtn"],
                    as: "order_details",
                    include: {
                        model: Product,
                        as: "products",
                        attributes: ["id", "title"],
                    },
                },
                {
                    model: User,
                    attributes: ["id", "first_name", "last_name"],
                    as: "user",
                },
            ],
            distinct: true,
            limit: pageSize,
            offset: (page - 1) * pageSize,
            order: [["id", "DESC"]],
        });

        // Get ALL orders (without filters) to calculate total metrics
        const allOrders = await Order.findAll({
            attributes: [
                "id",
                "total_amount",
                "order_status",
            ],
            include: [
                {
                    model: OrderDetail,
                    attributes: ["total_qtn"],
                    as: "order_details",
                },
            ],
        });

        // Calculate total metrics from all orders
        let totalSales = 0;
        let completedCount = 0;
        let rtoValue = 0;
        let rtoCount = 0;
        let totalUnitsSold = 0;

        allOrders.forEach((order) => {
            const isCompleted = order.order_status === "delivered";
            const isRTO = ["returned", "cancelled"].includes(order.order_status);
            const amount = parseFloat(order.total_amount || 0);

            if (isCompleted) {
                completedCount++;
            }
            totalSales += amount;
            if (isRTO) {
                rtoValue += amount;
                rtoCount++;
            }

            // Calculate total units sold if needed
            const units = order.order_details.reduce((acc, orderDetail) => {
                return acc + parseFloat(orderDetail.total_qtn || 0);
            }, 0);
            totalUnitsSold += units;
        });

        const averageOrderValue = completedCount > 0 ? totalSales / completedCount : 0;
        const netRevenue = totalSales - rtoValue;

        // Map the paginated orders for response
        const mappedOrders = orders.map((order) => {
            const unitsSold = order.order_details.reduce((acc, orderDetail) => {
                return acc + parseFloat(orderDetail.total_qtn);
            }, 0);

            return {
                date: order.created_at,
                orderId: order.id,
                order_no: order?.order_no,
                customerName: order?.user?.first_name + " " + order?.user?.last_name,
                channel: order.source,
                unitsSold,
                total_amount: order.total_amount,
                orderStatus: order.order_status,
                paymentStatus: order.payment_status,
                paymentMode: order.payment_mode,
                products: order?.order_details.map((orderDetail) => ({
                    id: orderDetail?.products?.id,
                    name: orderDetail?.products?.title,
                })),
            };
        });

        const headerData = {
            totalSales,
            averageOrderValue,
            rtoCount,
            rtoValue,
            netRevenue,
            totalUnitsSold
        };

        return {
            status: true,
            statusCode: 200,
            message: "Sales report fetched successfully.",
            data: {
                mappedOrders,
                count,
                headerData,
            },
        };
    } catch (error) {
        console.error("Order calculation error:", error);
        return {
            status: false,
            statusCode: 500,
            message: error.statusCode == 400 ? error.message : "Something went wrong while -- calculating the order amount.",
            data: [],
        };
    }
};

const sendOrderStatusEmail = async ({ status, orderNum, orderId, userId, shippingAddressId, subject, courierName }) => {
    const user = await User.findByPk(userId, { attributes: ["first_name", "email"] });
    let email = user.email;
    if (!email) {
        const shippingAddress = UserAddress.findByPk(shippingAddressId, { attributes: ["email"], paranoid: false });
        email = shippingAddress.email;
    }

    let message = "";
    if (status == "Shipped") {
        message = orderShipped({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name || "",
            orderNum,
            orderId,
            courierName
        });
    }
    else if (status == "Delivered") {
        message = orderDelivered({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name || "",
            orderNum,
            orderId,
        });
    }

    helpers.sendMail({ to: user.email, subject: "Refund Processed", message });
};

exports.dashboardData = async () => {
    try {
        // Define date ranges
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const yesterdayStart = new Date(todayStart);
        yesterdayStart.setDate(todayStart.getDate() - 1);
        const yesterdayEnd = new Date(todayEnd);
        yesterdayEnd.setDate(todayEnd.getDate() - 1);

        const orders = await Order.findAll({
            attributes: ["id", "order_no", "total_amount", "created_at", "order_status"],
            where: {
                order_type: {
                    [Op.not]: 'fail'
                }
            },
            include: [
                {
                    model: OrderDetail,
                    as: "order_details",
                    attributes: ["id", "total_qtn"],
                },
                {
                    model: User,
                    as: "user",
                    attributes: ["id", "first_name", "last_name"],
                },
            ],
            order: [["created_at", "DESC"]],
        });

        const todayOrders = orders.filter((order) => {
            const orderDate = new Date(order.created_at);
            return orderDate >= todayStart && orderDate <= todayEnd;
        });

        const yesterdayOrders = orders.filter((order) => {
            const orderDate = new Date(order.created_at);
            return orderDate >= yesterdayStart && orderDate <= yesterdayEnd;
        });

        const allUniqueCustomers = await User.count({ where: { role: "b2c" } });
        const todayUniqueCustomers = await User.count({
            where: {
                role: "b2c",
                created_at: {
                    [Op.between]: [todayStart, todayEnd],
                },
            },
        });

        const yesterdayUniqueCustomers = [
            ...new Set(yesterdayOrders.map((order) => order?.user?.id)),
        ].length;

        const allProductsSold = orders.reduce((acc, order) => {
            return (
                acc +
                order.order_details.reduce(
                    (sum, detail) => sum + parseFloat(detail.total_qtn),
                    0
                )
            );
        }, 0);

        const todayProductsSold = todayOrders.reduce((acc, order) => {
            return (
                acc +
                order.order_details.reduce(
                    (sum, detail) => sum + parseFloat(detail.total_qtn),
                    0
                )
            );
        }, 0);

        const yesterdayProductsSold = yesterdayOrders.reduce((acc, order) => {
            return (
                acc +
                order.order_details.reduce(
                    (sum, detail) => sum + parseFloat(detail.total_qtn),
                    0
                )
            );
        }, 0);

        const calcPercentageChange = (todayVal, yesterdayVal) => {
            if (yesterdayVal === 0) return todayVal > 0 ? 100 : 0;
            return ((todayVal - yesterdayVal) / yesterdayVal) * 100;
        };

        const todayPlacedOrders = todayOrders.map((order) => ({
            order_no: order.order_no,
            orderId: order.id,
            customerName: order.user.first_name + " " + order.user.last_name,
            orderPrice: parseFloat(order.total_amount).toFixed(2),
            status: order.order_status,
        }));

        const todayReturnedOrders = todayOrders
            .filter((order) => order.order_status === "returned")
            .map((order) => ({
                order_no: order.order_no,
                orderId: order.id,
                customerName: order.user.first_name + " " + order.user.last_name,
                orderPrice: parseFloat(order.total_amount).toFixed(2),
                status: order.order_status,
            }));

        const data = {
            allTime: {
                totalSales: orders.reduce(
                    (acc, order) => acc + parseFloat(order.total_amount),
                    0
                ).toFixed(2),
                totalProductsSold: allProductsSold,
                totalOrders: orders.length,
                totalCustomers: allUniqueCustomers,
            },
            today: {
                totalSales: todayOrders.reduce(
                    (acc, order) => acc + parseFloat(order.total_amount),
                    0
                ).toFixed(2),
                totalProductsSold: todayProductsSold,
                totalOrders: todayOrders.length,
                totalCustomers: todayUniqueCustomers,
                placedOrders: todayPlacedOrders,
                returnedOrders: todayReturnedOrders,
            },
            percentageChangeFromYesterday: {
                totalSales: calcPercentageChange(
                    todayOrders.reduce(
                        (acc, order) => acc + parseFloat(order.total_amount),
                        0
                    ),
                    yesterdayOrders.reduce(
                        (acc, order) => acc + parseFloat(order.total_amount),
                        0
                    )
                ).toFixed(2),
                totalProductsSold: calcPercentageChange(
                    todayProductsSold,
                    yesterdayProductsSold
                ).toFixed(2),
                totalOrders: calcPercentageChange(
                    todayOrders.length,
                    yesterdayOrders.length
                ).toFixed(2),
                totalCustomers: calcPercentageChange(
                    todayUniqueCustomers,
                    yesterdayUniqueCustomers
                ).toFixed(2),
            },
        };

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: { data },
        };
    } catch (error) {
        console.error("Dashboard error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving dashboard data.",
            data: {},
        };
    }
};

exports.dashboardDataForB2b = async () => {
    try {
        // Define date ranges
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const yesterdayStart = new Date(todayStart);
        yesterdayStart.setDate(todayStart.getDate() - 1);
        const yesterdayEnd = new Date(todayEnd);
        yesterdayEnd.setDate(todayEnd.getDate() - 1);

        const allUniqueCustomers = await User.count({ where: { role: "b2b" } });

        const todayUniqueCustomers = await User.count({
            where: {
                role: "b2b",
                created_at: {
                    [Op.between]: [todayStart, todayEnd],
                },
            },
        });

        // const yesterdayUniqueCustomers = [
        //     ...new Set(yesterdayOrders.map((order) => order?.user?.id)),
        // ].length;

        const numOfEnquiries = await Enquiry.count({});
        const todayNumOfEnquiries = await Enquiry.count({
            where: {
                created_at: {
                    [Op.between]: [todayStart, todayEnd],
                },
            }
        });

        const data = {
            allUniqueCustomers, todayUniqueCustomers, numOfEnquiries, todayNumOfEnquiries
        };

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: data,
        };
    } catch (error) {
        console.error("Dashboard error:", error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving dashboard data.",
            data: {},
        };
    }
};

exports.restockVariantQty = async ({
    placedOrder,
    orderDetails,
    action,
    remarks,
    transaction,
}) => {
    try {
        const variantIds = orderDetails?.length
            ? orderDetails.map((d) => d.varient_id)
            : placedOrder.order_details.map((d) => d.varient_id);

        const variants = await ProductVariant.findAll({
            where: { id: variantIds },
            attributes: ["id", "stack_quantity", "stock_status", "product_id"],
            transaction,
        });

        const productQtyChanged = {}; // product_id -> qty change

        for (const variant of variants) {
            const variantOrder = (orderDetails?.length
                ? orderDetails
                : placedOrder.order_details
            ).find((d) => d.varient_id == variant.id);

            const qty = parseFloat(variantOrder?.total_qtn || 0);
            const productId = variant.product_id;

            // Adjust stack_quantity of variant
            if (action === "add") {
                variant.stack_quantity += qty;
            } else {
                variant.stack_quantity -= qty;
            }

            // Track total change per product
            productQtyChanged[productId] = (productQtyChanged[productId] || 0) + qty;

            await Inventory.create({
                product_id: productId,
                variant_id: variant.id,
                type: action === "add" ? "Addition" : "Reduction",
                source: "Auto",
                quantity: qty,
                remarks
            }, { transaction });

            await variant.save({ transaction });
        }

        // Create Inventory entry for each product's total quantity change
        for (const [productId, qtyChange] of Object.entries(productQtyChanged)) {
            await Inventory.create({
                product_id: productId,
                type: action === "add" ? "Addition" : "Reduction",
                source: "Auto",
                quantity: qtyChange,
                remarks
            }, { transaction });

            // Update product quantity using Sequelize.literal
            const quantityUpdate = literal(`quantity ${action === "add" ? '+' : '-'} ${qtyChange}`);

            await Product.update({
                quantity: quantityUpdate
            }, {
                where: { id: productId },
                transaction
            });
        }
    } catch (err) {
        throw err;
    }
};

exports.restockProductQty = async ({
    placedOrder,
    orderDetails,
    action,
    remarks,
    transaction,
}) => {
    try {
        // console.log("placedOrder:", placedOrder)
        const productIds = orderDetails?.length
            ? orderDetails.map((orderDetail) => orderDetail.product_id)
            : placedOrder.order_details.map(
                (orderDetail) => orderDetail.product_id
            );

        // console.log("productIds:", productIds)

        const products = await Product.findAll({
            where: { id: productIds },
            attributes: ["id", "quantity"],
            transaction,
        });

        // console.log("products:", products)

        for (const product of products) {
            if (!product) return;

            let productOrderQty = orderDetails?.length
                ? orderDetails.find(
                    (orderDetail) => orderDetail.product_id == product.id
                )?.total_qtn
                : placedOrder.order_details.find(
                    (orderDetail) => orderDetail.product_id == product.id
                )?.total_qtn;

            const parsedProductOrderQty = parseFloat(productOrderQty || 0);
            const parsedStockQty = parseFloat(product.quantity || 0);

            product.quantity =
                action == "add"
                    ? parsedStockQty + parsedProductOrderQty
                    : parsedStockQty - parsedProductOrderQty;

            await product.save({ transaction });

            const inventory = await Inventory.create({
                product_id: product.id,
                type: action == "add" ? "Addition" : "Reduction",
                source: "Auto",
                quantity: parsedProductOrderQty,
                remarks
            }, { transaction });
        }

        return;
    } catch (err) {
        throw err;
    }
};

/* THis function only supports global tax system
    i.e., all products will be charged tax at once, Different taxes on diff products doesn't work.
    No tax for a product also doesn't work.
*/
exports.fetchCalculation = async (data) => {
    try {
        let products = data.products || [];
        let variants = data.variants || [];
        if (!products.length && !variants.length) {
            const err = {
                status: false,
                statusCode: 400,
                message: "Order must contain atleast one product or one variant!",
                data: [],
            };

            throw err;
        }

        let variantMap = [];
        let productMap = [];

        if (products.length) {
            // Finding taxes and mapping with products
            const productIds = products.map((prod) => prod.product_id);
            const productsWithTax = await this.getProductsWithTaxes({ productIds });
            products = products.map((product) => ({
                ...product,
                ...productsWithTax.find((p) => product.product_id == p.id),
            }));

            productMap = await this.getMappedProducts(products);
        }

        if (variants.length) {
            const variantsProductIds = variants.map(
                (variant) => variant.product_id
            );

            const variantsWithTax = await this.getProductsWithTaxes({
                productIds: variantsProductIds,
            });

            variants = variants.map((variant) => ({
                ...variant,
                ...variantsWithTax.find((p) => variant.product_id == p.id),
            }));

            variantMap = await this.getMappedVariants(variants);
        }

        const globalTax = await GlobalTax.findOne({
            raw: true
        });

        // Finding discount
        const additionalDiscount = parseFloat(data.additionalDiscount || 0);

        let orderPrice = 0;
        let subTotalAmount = 0;

        // Validate all products
        for (const product of products) {
            const variant = productMap.get(product.product_id);

            if (!variant || parseFloat(variant.quantity) < parseFloat(product.quantity)) {
                const err = {
                    status: false,
                    statusCode: 400,
                    message: "Some items are out of stock.",
                    data: [],
                };

                throw err;
            }

            const subTotal =
                parseFloat(product.quantity || 0) *
                parseFloat(variant.price || 0);

            product.amount = parseFloat(variant.price || 0);
            product.subTotal = subTotal;
            product.total_amount = subTotal;

            orderPrice += subTotal;
            subTotalAmount += subTotal;
        }

        for (const product of variants) {
            const variant = variantMap.get(
                `${product.product_id}_${product.variant_id}`
            );

            if (!variant || parseFloat(variant.stack_quantity) < parseFloat(product.quantity)) {
                // console.log("v:", variant)
                const err = {
                    status: false,
                    statusCode: 400,
                    message: "Some items are out of stock.",
                    data: [],
                };

                throw err;
            }

            const subTotal =
                parseFloat(product.quantity || 0) *
                parseFloat(variant.price || 0);

            product.amount = parseFloat(variant.price || 0);
            product.subTotal = subTotal;
            product.total_amount = subTotal;

            orderPrice += subTotal;
            subTotalAmount += subTotal;
        }

        const supplyType = data.shipping_address
            ? await this.getSupplyType(data.shipping_address)
            : "Intra-State";

        const couponDisc = { id: null, amount: 0 };
        if (data.couponCode) {
            const couponDiscount = await this.getCouponDiscount(data.couponCode, orderPrice);
            // console.log("couponDiscount here----------->", couponDiscount)
            if (!couponDiscount.status) {
                // console.log("throwing coupon error!")
                const err = new Error();
                err.statusCode = couponDiscount.statusCode;
                err.message = couponDiscount.message;
                throw err;
            }
            // console.log("couponDiscount Logged from admin:", couponDiscount)

            const discountAmount = couponDiscount?.type == "Fixed"
                ? parseFloat(couponDiscount?.amount || 0)
                : Math.round((parseFloat(couponDiscount?.amount || 0) * parseFloat(orderPrice || 0)) / 100);

            couponDisc.id = couponDiscount.id;
            couponDisc.amount = !couponDiscount?.maxAmount
                ? discountAmount
                : discountAmount > couponDiscount?.maxAmount
                    ? couponDiscount?.maxAmount
                    : discountAmount

            // console.log("couponDisc after calculation:", couponDisc)
        }

        if (couponDisc.id) {
            orderPrice -= couponDisc.amount;
        }
        console.log(globalTax)
        let tax = globalTax?.is_exclusive
            ? (orderPrice * parseFloat(globalTax.igst_rate)) / 100
            : (orderPrice * parseFloat(globalTax.igst_rate)) / (100 + parseFloat(globalTax.igst_rate));

        orderPrice += tax;

        // console.log("SHIPPING CHARGES")

        if (Number(data.is_shipping_applicable)) {
            // console.log("Calculating shipping charges");
            var { price: shippingCharges, appliedShippingCharge } = await getShippingCharges({
                cod: String(data.payment_mode || "").toLowerCase() == "cod" ? true : false,
                prepaid: String(data.payment_status || "").toLowerCase() == "paid" ? true : false,
                orderPrice,
                supplyType,
            });

            orderPrice += shippingCharges;
        }

        if (globalTax.charge_on_shipping) {
            const taxOnShipping = shippingCharges * globalTax.igst_rate / 100;
            tax += taxOnShipping;
            orderPrice += taxOnShipping;
        }

        // console.log("Shipping Charges logged from fetch calculation:", shippingCharges)
        // console.log("appliedShippingCharge logged from fetch calculation:", appliedShippingCharge)

        const walletDeduction = parseFloat(data.wallet_deduction || 0);
        if (walletDeduction) {
            orderPrice -= walletDeduction;
        }

        return {
            products,
            variants,
            subTotal: subTotalAmount,
            shippingCharges: shippingCharges,
            additionalDiscount,
            couponDisc,
            totalTax: tax,
            orderPrice: Math.round(orderPrice),
            supplyType,
            walletDeduction,
            appliedShippingCharge
        };
    } catch (err) {
        throw err;
    }
};

exports.getProductsWithTaxes = async ({ productIds }) => {
    try {
        const productsHsnCodes = await Product.findAll({
            where: { id: productIds },
            attributes: ["id", "hsn_code"],
            raw: true,
        });

        const hsnCodeIds = productsHsnCodes.map((prod) => prod.hsn_code);
        // console.log("hsnCodeIds:", hsnCodeIds)

        const hsnTaxes = await HsnTax.findAll({
            attributes: ["hsn_code_id", "cgst_rate", "sgst_rate", "igst_rate"],
            where: { hsn_code_id: hsnCodeIds, status: true },
            raw: true,
        });

        // console.log("hsnTaxes:", hsnTaxes)

        const globalTaxes = await GlobalTax.findOne({ raw: true });
        // console.log("globalTaxes:",globalTaxes )

        const productTaxes = productsHsnCodes.map((prod) => {
            const cgstRate = parseFloat(
                hsnTaxes.find((tax) => prod.hsn_code == tax.hsn_code_id)
                    ?.cgst_rate ?? globalTaxes?.cgst_rate
            );
            const sgstRate = parseFloat(
                hsnTaxes.find((tax) => prod.hsn_code == tax.hsn_code_id)
                    ?.sgst_rate ?? globalTaxes?.sgst_rate
            );
            const igstRate = parseFloat(
                hsnTaxes.find((tax) => prod.hsn_code == tax.hsn_code_id)
                    ?.igst_rate ?? globalTaxes?.igst_rate
            );

            return {
                ...prod,
                cgstRate,
                sgstRate,
                igstRate,
            };
        });

        return productTaxes;
    } catch (err) {
        throw err;
    }
};

exports.getMappedVariants = async (products) => {
    try {
        const variantConditions = products.map((prod) => ({
            product_id: prod.product_id,
            id: prod.variant_id,
        }));

        // Fetch all variants in one query  
        const variants = await ProductVariant.findAll({
            where: {
                [Op.or]: variantConditions,
            },
        });

        const variantMap = new Map();
        variants.forEach((v) => {
            variantMap.set(`${v.product_id}_${v.id}`, v);
        });

        return variantMap;
    } catch (err) {
        throw err;
    }
};

exports.getMappedProducts = async (products) => {
    try {
        const productIds = products.map((prod) => prod.product_id);

        // Fetch all variants in one query
        const allProducts = await Product.findAll({
            where: { id: productIds },
        });

        const productMap = new Map();
        allProducts.forEach((p) => {
            productMap.set(p.id, p);
        });

        return productMap;
    } catch (err) {
        throw err;
    }
};

exports.getCouponDiscount = async (couponCode, orderPrice = null) => {
    try {
        let couponDiscount = { type: null, amount: 0, maxAmount: null };
        const now = new Date();
        now.setHours(23, 59, 59);

        if (couponCode) {
            const coupon = await CouponCode.findOne({
                where: {
                    code: couponCode,
                    status: true,
                    start_date: { [Op.lte]: now },
                    end_date: { [Op.gte]: now }
                }
            });

            if (!coupon) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Invalid Coupon Code!",
                    data: [],
                };
            }

            const date = new Date();
            if (date <= coupon.start_date || date >= coupon.end_date) {
                return {
                    status: false,
                    statusCode: 422,
                    message: "Coupon Code expired!",
                    data: [],
                };
            }

            if (!coupon.status) {
                return {
                    status: false,
                    statusCode: 422,
                    message: "Coupon deactivated!",
                    data: [],
                };
            }

            if (orderPrice && (parseFloat(coupon.min_order_amount) > parseFloat(orderPrice || 0))) {
                return {
                    status: false,
                    statusCode: 422,
                    message: "Coupon code not applicable at this price!",
                    data: [],
                };
            }

            couponDiscount.id = coupon.id;
            couponDiscount.type = coupon.type;
            couponDiscount.amount = parseFloat(coupon.amount);
            couponDiscount.maxAmount = parseFloat(coupon.max_amount || 0);
            couponDiscount.status = true;
        }

        return couponDiscount;
    } catch (err) {
        throw err;
    }
};

const getShippingCharges = async ({ cod, prepaid, orderPrice, supplyType }) => {
    try {
        const outOfState = supplyType == "Intra-State" ? false : true;

        // console.log("cod:", cod)
        // console.log("prepaid:", prepaid)
        // console.log("orderPrice:", orderPrice)
        // console.log("supplyType:", supplyType)
        // console.log("outOfState:", outOfState)

        const shippingCharges = await ShippingCharge.findAll({ raw: true });
        // console.log("shippingCharges:", shippingCharges)

        // 1. Try exact match firstd
        let charge = shippingCharges.find(charge =>
            charge.cash_on_delivery == cod &&
            charge.out_of_state == outOfState &&
            (charge.min_order_price == null || parseFloat(charge.min_order_price) <= orderPrice) &&
            (charge.max_order_price == null || parseFloat(charge.max_order_price) >= orderPrice)
        );

        // console.log("charge:", charge)

        if (!charge) {
            let bestMatch = null;
            let bestScore = -1;
            let highestPrice = -1;

            for (const c of shippingCharges) {
                // Skip if price range is invalid (only if min/max is not null)
                if (
                    (c.min_order_price != null && parseFloat(c.min_order_price) > orderPrice) ||
                    (c.max_order_price != null && parseFloat(c.max_order_price) < orderPrice)
                ) {
                    continue;
                }

                // Calculate match score (only count if field is not null)
                let score = 0;
                if (c.cash_on_delivery != null && c.cash_on_delivery == cod) score++;
                else if (c.cash_on_delivery != null) continue; // Skip if non-null but doesn't match

                if (c.out_of_state != null && c.out_of_state == outOfState) score++;
                else if (c.out_of_state != null) continue; // Skip if non-null but doesn't match

                // If score is better, or same score but higher price, update bestMatch
                const currentPrice = parseFloat(c.price);
                if (score > bestScore || (score == bestScore && currentPrice > highestPrice)) {
                    bestScore = score;
                    highestPrice = currentPrice;
                    bestMatch = c;
                }
            }

            charge = bestMatch;

            // 3. Fallback to all nulls if no partial match
            if (!charge) {
                charge = shippingCharges.find(c =>
                    c.cash_on_delivery == null &&
                    c.out_of_state == null &&
                    c.min_order_price == null &&
                    c.max_order_price == null
                );
            }
        }

        // console.log("Charge:", charge)

        return {
            price: parseFloat(charge?.price || 0),
            appliedShippingCharge: charge
        };
    } catch (err) {
        throw err;
    }
};

exports.getSupplyType = async (shippingAddressId) => {
    try {
        const companyDetails = await CompanyDetail.findOne({
            raw: true,
            attributes: ["state"],
        });
        const shippingAddress = await UserAddress.findByPk(shippingAddressId, {
            raw: true,
            attributes: ["state"],
            paranoid: false
        });
        const supplyType =
            companyDetails?.state == shippingAddress?.state
                ? "Intra-State"
                : "Inter-State";

        return supplyType;
    } catch (err) {
        throw err;
    }
};

exports.getAuthTokenForShipment = async () => {
    try {
        const shippingProviderName = "Shiprocket";
        // FETCH OR CREATE LOGIN TOKEN
        const loginDetails = await ShippingLoginDetails.findOne({
            where: { shipping_provider_name: shippingProviderName }
        });

        // console.log("loginDetails:", loginDetails)

        let token;
        if (!loginDetails || !loginDetails.token) {
            const data = await shipmentAuthApi();
            token = data.token;
            await loginDetails.update({ token });
            // loginDetails.token = token;
            // await loginDetails.save();
        } else {
            const updatedAt = new Date(loginDetails.updated_at);
            const currentDate = new Date();
            const nineDaysInMs = 9 * 24 * 60 * 60 * 1000; // 9 days in milliseconds

            if (updatedAt.getTime() + nineDaysInMs < currentDate.getTime()) {
                const data = await shipmentAuthApi();
                token = data.token;
                await loginDetails.update({ token });
            }
        }

        // console.log("loginDetails.token:", loginDetails.token)

        return loginDetails.token;
    } catch (err) {
        throw err;
    }
};

const convertToCm = (value, unit) => {
    if (value === null || value === undefined || isNaN(value)) {
        return 0; // or throw an error if invalid input
    }

    const lowerUnit = unit.toLowerCase();

    switch (lowerUnit) {
        case 'mm':
            return value / 10; // 10 mm = 1 cm
        case 'inch':
            return value * 2.54; // 1 inch = 2.54 cm
        case 'm':
            return value * 100; // 1 m = 100 cm
        case 'cm':
            return value; // already in cm
        default:
            console.warn(`Unknown unit: ${unit}. Returning value as cm.`);
            return value; // assume it's already in cm (or throw an error)
    }
};

const shipmentAuthApi = async () => {
    try {
        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/auth/login";
        const params = {
            email: process.env.SHIPMENT_EMAIL,
            password: process.env.SHIPMENT_PASSWORD
        };

        // console.log("params:", params);

        const loginResponse = await axios.post(apiEndpoint, params, {
            headers: {
                // "x-api-key": apiKey,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        console.log(loginResponse.data)
        return loginResponse.data;


    } catch (err) {
        throw err;
    };
};

const createShipmentOrder = async ({ order, orderedVariantDetails, orderedProductDetails, type, pickupLocation }) => {
    try {
        const billingAddress = await UserAddress.findByPk(order.billing_address, { paranoid: false, raw: true });

        const shippingIsBilling = order.billing_address == order.shiping_address
            ? true
            : false;

        const shippingAddress = shippingIsBilling
            ? billingAddress
            : await UserAddress.findByPk(order.shiping_address, { paranoid: false, raw: true });

        const billingParams = {
            billing_customer_name: billingAddress.first_name,
            billing_last_name: billingAddress.last_name,
            billing_address: billingAddress.address,
            billing_city: billingAddress.city,
            billing_pincode: billingAddress.pincode,
            billing_state: billingAddress.state,
            billing_country: billingAddress.country,
            billing_email: billingAddress.email,
            billing_phone: billingAddress.phone_number,
        };

        const shippingParams = shippingIsBilling
            ? {}
            : {
                shipping_customer_name: shippingAddress.first_name,
                shipping_last_name: shippingAddress.last_name,
                shipping_address: shippingAddress.address,
                shipping_city: shippingAddress.city,
                shipping_pincode: shippingAddress.pincode,
                shipping_state: shippingAddress.state,
                shipping_country: shippingAddress.country,
                shipping_email: shippingAddress.email,
                shipping_phone: shippingAddress.phone_number,
            };

        const variantIds = orderedVariantDetails.map(variant => variant.id);
        const variantProductIds = orderedVariantDetails.map(variant => variant.product_id);
        const productIds = orderedProductDetails.map(product => product.product_id);

        const products = await Product.findAll({
            where: { id: [...variantProductIds, ...productIds] },
            attributes: ["id", "title", "sku", "weight", "weight_unit", "lenght", "lenght_unit", "height", "height_unit", "width", "width_unit"],
            include: {
                model: ProductVariant,
            }
        });

        let maxLength = 0;
        let maxBreadth = 0;
        let totalHeight = 0;
        let totalWeight = 0;

        const globalTax = await GlobalTax.findOne({ raw: true });

        // Calculate total order value without shipping charges for discount proportion calculation
        const orderTotalBeforeDiscount = parseFloat(order.sub_total_amount) + parseFloat(order.tax);

        // Calculate discount proportion for each item
        const orderedProducts = orderedProductDetails.map(orderedProduct => {
            const product = products.find(p => p.id == orderedProduct.product_id);

            const weight = product.weight_unit == "gm" ? Number(product.weight) / 1000 : Number(product.weight);
            totalWeight += weight * Number(orderedProduct.total_qtn);

            const productHeight = convertToCm(Number(product.height), product.height_unit)
            const productWidth = convertToCm(Number(product.width), product.width_unit)
            const productLength = convertToCm(Number(product.lenght), product.lenght_unit)

            if (productLength > maxLength) maxLength = productLength;
            if (productWidth > maxBreadth) maxBreadth = productWidth;
            totalHeight += productHeight * Number(orderedProduct.total_qtn);

            // Calculate item's contribution to order total
            const itemTotal = Number(orderedProduct.unit_price) * Number(orderedProduct.total_qtn);
            const itemTax = itemTotal * (parseFloat(globalTax.igst_rate) / 100);
            const itemTotalWithTax = itemTotal + itemTax;

            // Calculate proportional discount for this item
            const itemProportion = itemTotalWithTax / orderTotalBeforeDiscount;
            const itemDiscount = order.coupon_discount ? parseFloat(order.coupon_discount) * itemProportion : 0;
            const unitDiscount = itemDiscount / Number(orderedProduct.total_qtn);

            return {
                name: product.title,
                sku: product.sku,
                units: Number(orderedProduct.total_qtn),
                selling_price: Number(orderedProduct.unit_price),
                discount: unitDiscount.toFixed(2), // Unit discount
                tax: globalTax.igst_rate,
                hsn: product.hsn_code || "", // Add HSN code if available
            };
        });

        const orderedVariants = orderedVariantDetails.map(orderedVariant => {
            const product = products.find(p => p.id == orderedVariant.product_id);
            const variant = product?.ProductVariants?.find(v => v.id == orderedVariant.varient_id);

            const weight = product.weight_unit == "Gm" ? Number(product.weight) / 1000 : Number(product.weight);
            totalWeight += weight * Number(orderedVariant.total_qtn);

            const productHeight = convertToCm(Number(product.height), product.height_unit)
            const productWidth = convertToCm(Number(product.width), product.width_unit)
            const productLength = convertToCm(Number(product.lenght), product.lenght_unit)

            if (productLength > maxLength) maxLength = productLength;
            if (productWidth > maxBreadth) maxBreadth = productWidth;
            totalHeight += productHeight * Number(orderedVariant.total_qtn);

            // Calculate item's contribution to order total
            const itemTotal = Number(orderedVariant.unit_price) * Number(orderedVariant.total_qtn);
            const itemTax = itemTotal * (parseFloat(globalTax.igst_rate) / 100);
            const itemTotalWithTax = itemTotal + itemTax;

            // Calculate proportional discount for this item
            const itemProportion = itemTotalWithTax / orderTotalBeforeDiscount;
            const itemDiscount = order.coupon_discount ? parseFloat(order.coupon_discount) * itemProportion : 0;
            const unitDiscount = itemDiscount / Number(orderedVariant.total_qtn);

            return {
                name: `${product.title} - ${variant.name}`,
                sku: variant.sku,
                units: Number(orderedVariant.total_qtn),
                selling_price: Number(orderedVariant.unit_price),
                discount: unitDiscount.toFixed(2), // Unit discount
                tax: globalTax.igst_rate,
                hsn: product.hsn_code || "", // Add HSN code if available
            };
        });

        // Calculate total discount for ShipRocket validation
        const totalItemDiscount = [...orderedProducts, ...orderedVariants].reduce((sum, item) => {
            return sum + (parseFloat(item.discount) * item.units);
        }, 0);

        // Order IDs passed to shiprocket must be unique for their own db, No prefix and 'T-' in prefix can't be used anymore.
        const params = {
            order_id: `TBM-${type}-${order.order_no}`,
            order_date: new Date(order.created_at).toISOString().split('T')[0],

            pickup_location: pickupLocation,

            shipping_is_billing: shippingIsBilling,

            ...billingParams,
            ...shippingParams,

            order_items: [...orderedProducts, ...orderedVariants],

            shipping_charges: Number(order.shipping_charges),
            payment_method: order.payment_mode == "COD" ? "COD" : "Prepaid",
            sub_total: parseFloat(order.sub_total_amount),
            length: maxLength,
            breadth: maxBreadth,
            height: totalHeight,
            weight: totalWeight,

            // Ensure total_discount matches sum of item discounts
            total_discount: parseFloat((totalItemDiscount || 0).toFixed(2) || 0)
        };

        // console.log("params:", JSON.stringify(params, null, 2));

        const token = await this.getAuthTokenForShipment();

        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/orders/create/adhoc";
        const apiResponse = await axios.post(apiEndpoint, params, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        // console.log(apiResponse.data);
        return apiResponse.data;

    } catch (err) {
        console.error("Error creating shipment order:", err.response?.data || err.message);
        throw err;
    }
};

const cancelShipmentOrder = async ({ shipmentOrderId }) => {
    try {
        const token = await this.getAuthTokenForShipment();

        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/orders/cancel";
        const apiResponse = await axios.post(apiEndpoint, { ids: [shipmentOrderId] }, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        // console.log(apiResponse.data);
        return apiResponse.data;

    } catch (err) {
        throw err;
    }
};

const createAWB = async ({ shipmentId }) => {
    try {
        const token = await this.getAuthTokenForShipment();

        const apiEndpoint = "https://apiv2.shiprocket.in/v1/external/courier/assign/awb";
        const apiResponse = await axios.post(apiEndpoint, { shipment_id: Number(shipmentId) }, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        if (apiResponse.data.status_code == 350) {
            const error = new Error(apiResponse.data.message)
            error.statusCode = 350;
            throw error;
        }

        // console.log("apiResponse:", apiResponse);
        // console.log("apiResponse.data:", apiResponse.data);
        return apiResponse.data;

    } catch (err) {
        throw err;
    }
};

const trackShipment = async ({ awb_code }) => {
    try {
        const token = await this.getAuthTokenForShipment();
        const apiEndpoint = `https://apiv2.shiprocket.in/v1/external/courier/track/awb/${awb_code}`;
        const apiResponse = await axios.get(apiEndpoint, {
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        // console.log(apiResponse.data);
        return apiResponse.data;

    } catch (err) {
        throw err;
    }
};

const checkServiceability = async ({ pickupPincode, deliveryPincode, cod, weight }) => {
    try {
        const token = await this.getAuthTokenForShipment();

        const apiEndpoint = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/`;
        const apiResponse = await axios.get(apiEndpoint, {
            params: {
                pickup_postcode: Number(pickupPincode),
                delivery_postcode: Number(deliveryPincode),
                cod,
                weight
            },
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json; charset=utf-8"
            }
        });

        // console.log("apiResponse.data.data.available_courier_companies.length:", apiResponse.data.data.available_courier_companies.length);

        // console.log("apiResponse:", apiResponse);
        // console.log("apiResponse.data:", apiResponse.data);
        // console.log("apiResponse.data:", apiResponse.data.available_courier_companies[0]);

        return apiResponse.data;

    } catch (err) {
        throw err;
    }
};

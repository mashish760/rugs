const Cart = require("../../models/cartModel");
const Product = require("../../models/productModel");
const User = require("../../models/userModel");
const Order = require("../../models/orderModel");
const { getImageUrl } = require("../../config/helpers");
const OrderDetail = require("../../models/oderDetailsModels");
const ProductVariant = require("../../models/productVariantModel");
const Media = require("../../models/mediaModel");
const UserAddress = require("../../models/userAddressModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const Attribute = require("../../models/attributeModel");
const { Op, fn, col } = require("sequelize");
const Return = require("../../models/returnModel");
const helpers = require("../../config/helpers");
const adminOrderService = require("../Admin/orderService");
const { orderConfirmation, returnRequest, orderPlacedAdmin, orderDeliveredAdmin } = require("../../config/emailMessages");
const walletTransactionService = require("../../services/Admin/walletTransactionService");
const {
    getProductsWithTaxes,
    getMappedProducts,
    getMappedVariants,
    getCouponDiscount,
    getSupplyType,
	restockProductQty,
	restockVariantQty,
	// createShipmentOrder,
	fetchCalculation
} = require("../../services/Admin/orderService");
const { sequelize } = require("../../models");
const ShippingCharge = require("../../models/shippingChargesModel");
const Refund = require("../../models/refundModel");
const CustomerReview = require("../../models/customerReviewModel");
const WishList = require("../../models/wishListModel");
const Homepage = require("../../models/homepageModel");
const GlobalTax = require("../../models/globalTaxModel");
const WalletTransaction = require("../../models/walletTransactionModel");
const { orderPlacedMessage, orderPlacedAdminMessage, orderDeliveredAdminMessage } = require("../../config/smsMessages");

// This order creation sets orderStatus as "Pending" and does not create shipment order for any and all orders
// Order stays pending until admin confirms it.
exports.CreateOrder = async (reqBody) => {
    try {
        const userId = reqBody.user_id;

        const cartItems = await Cart.findAll({
            where: { user_id: userId },
        });

        if (cartItems.length === 0) {
            return {
                status: false,
                statusCode: 400,
                message: "No items found.",
                data: [],
            };
        }

        const data = {
            user_id: userId,
            billing_address: reqBody.billing_address,
            shipping_address: reqBody.shiping_address,
            payment_status: reqBody.payment_status,
            payment_mode: reqBody.payment_mode,
            is_shipping_applicable: true,
            wallet_deduction: parseFloat(reqBody.wallet_deduction || 0),
            additionalDiscount: parseFloat(reqBody.additional_discount || 0),
            couponCode: reqBody.couponCode || null
        };

        data.variants = [];
        data.products = [];

        // Check stock availability
        for (const cartItem of cartItems) {
            if (cartItem.varient_id) {
                data.variants.push({
                    product_id: cartItem.product_id,
                    variant_id: cartItem.varient_id,
                    quantity: Number(cartItem.total_qtn),
                });
            } else {
                data.products.push({
                    product_id: cartItem.product_id,
                    quantity: Number(cartItem.total_qtn),
                });
            }
        }

        let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await fetchCalculation(data);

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

            const orderStatus = reqBody.order_type == "fail"
                ? "failed"
                : "pending";

            var order = await Order.create(
                {
                    order_no: formattedOrderNo,
                    user_id: data.user_id, // Check if ID is valid
                    billing_address: data.billing_address, //Check if valid
                    shiping_address: data.shipping_address, //Check if valid
                    total_itmes: products.length + variants.length,
                    source: reqBody.source,
                    sub_total_amount: subTotalAmount,
                    coupon_code_id_used: couponDisc.id,
                    coupon_discount: couponDisc.amount,
                    shipping_charges: shippingCharges,
                    total_amount: totalAmount,
                    payment_status: data.payment_status,
                    order_status: orderStatus,
                    order_type: reqBody.order_type == "fail" ? "fail" : "success",
                    supply_type: supplyType,
                    payment_mode: reqBody.payment_mode,
                    utr_number: reqBody.utr_number,
                    tax: totalTax
                },
                { transaction }
            );

            const loyaltyPercentage = 1;
            const loyaltyPoints = Math.floor(subTotalAmount * loyaltyPercentage / 100);
            if (loyaltyPoints > 0) {
                const walletData = {
                    user_id: userId,
                    type: "Loyalty Points: Added",
                    order_id: order.id,
                    status: "Completed",
                    amount: loyaltyPoints,
                    date: new Date(),
                    remarks: null,
                    created_by: reqBody.source,
                };

                await walletTransactionService.store(walletData, transaction);
            }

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

            // -----------------------------------------------------------

            // If order is confirmed
            if (data.payment_status == "Paid" || data.payment_status == "paid") {
                // Capturing razorpay payment
                // if (order.utr_number) {
                //     await helpers.capturePayment(order.utr_number);
                // }

                if (orderedVariantDetails.length)
                    await restockVariantQty({
                        placedOrder: order,
                        orderDetails: orderedVariantDetails,
                        action: "sub",
                        remarks: "Sale",
                        transaction,
                    });
                if (orderedProductDetails.length)
                    await restockProductQty({
                        placedOrder: order,
                        orderDetails: orderedProductDetails,
                        action: "sub",
                        remarks: "sale",
                        transaction,
                    });

                // CALLLING SHIPPING API HERE...
                // const data = await createShipmentOrder({
                //     order,
                //     orderedVariantDetails,
                //     orderedProductDetails,
                //     type: "Order",
                // });

                // await order.update(
                //     {
                //         shipment_order_id: data.order_id,
                //         shipment_id: data.shipment_id,
                //         shipment_order_response: data,

                //         order_processed_date_time: new Date()
                //     },
                //     { transaction }
                // );
            }

            // Check balance is available and Deduct wallet amount
            if (data.wallet_deduction > 0) {
                const balance = await walletTransactionService.getUserBalance({
                    userId: userId,
                });
                if (balance < data.wallet_deduction)
                    throw new Error("Insufficient wallet balance!");

                const walletData = {
                    user_id: data.user_id,
                    type: "Deduction",
                    order_id: order.id,
                    status: "Completed",
                    amount: data.wallet_deduction,
                    date: new Date(),
                    remarks: null,
                    created_by: reqBody.source,
                };

                await walletTransactionService.store(walletData, transaction);
            }

            if (reqBody.order_type != "fail") {
                await Cart.destroy({
                    where: { user_id: userId },
                }, { transaction });
            }

            await transaction.commit();
        } catch (err) {
            // console.log("err:", err);
            await transaction.rollback();
            throw err;
        }

        // Creating invoice and email message and SMS
        const { invoiceBuffer, orderDetails } = await adminOrderService.createInvoice(order.id, true);
        const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + order.id + ".pdf";
        // console.log("orderDetails:", orderDetails);
        await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
        await order.update({ invoice: invoiceFileName });

        // console.log("orderDetails:", orderDetails)

        const productsForEmail = orderDetails.map((order) => {
            // console.log("order:", order)
            return `
                <tr>
                    <td>${ order.index }</td>
                    <td>${ order.description }</td>
                    <td>₹ ${ parseFloat(String(order.totalAmount).split(" ")[1].replace(",", "")) / parseFloat(order.quantity) }</td>
                    <td>${ order.quantity }</td>
                    <td>${ order.totalAmount }</td>
                </tr>
            `;
        });

        // console.log("productsForEmail:------------------>", productsForEmail)

        const user = await User.findByPk(userId, { attributes: ["first_name", "email", "mobile_number"] });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(reqBody.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const messageForUser = orderConfirmation({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name,
            products: productsForEmail,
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

        // Send Email to User
        helpers.sendMail({
            to: email,
            subject: "Order Confirmation",
            message: messageForUser,
            attachment: true,
            buffer: invoiceBuffer,
            fileName: "Invoice.pdf"
        });

        // Send Email to Admin

        const messageForAdmin = orderPlacedAdmin({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name,
            products: productsForEmail,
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
            to: "truebuymartlimited@gmail.com",
            subject: "Order Confirmation",
            message: messageForAdmin,
            attachment: true,
            buffer: invoiceBuffer,
            fileName: "Invoice.pdf"
        });

        // Send SMS
        // const templateId = process.env.SMS_ORDER_PLACED_TEMPLATE_ID;
        const smsMessage = orderPlacedMessage(user.first_name);
        await helpers.sendSMS({ phone: user.mobile_number, message: smsMessage });

        // Send SMS to Admin
        const adminSmsMessage = orderPlacedAdminMessage(user.first_name, order.order_no);
        await helpers.sendSMS({ phone: "9218014944", message: adminSmsMessage });

        return {
            status: true,
            statusCode: 200,
            message: reqBody.order_type == "fail"
                ? "Failed order logged successfully"
                : "Order placed successfully.",
            data: order,
        };
    } catch (error) {
        // console.error("Order creation error:", error);
        return {
            status: false,
            statusCode: error.statusCode || 500,
			message:
                error.statusCode == 500
                    ? "Something went wrong"
                    : error.message,
				data: [],
        };
    }
};

exports.myOrder = async (reqBody) => {
    try {
        const userId = reqBody.user_id;
        const { search, page = 1, limit = 10 } = reqBody;
        const offset = (page - 1) * limit;

        let whereCondition = { user_id: userId };

        if (search) {
            whereCondition = {
                [Op.and]: [
                    { user_id: userId },
                    {
                        order_code: {
                            [Op.like]: `%${search}%`,
                        },
                    },
                ],
            };
        }

        const { rows: orders, count } = await Order.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: User,
                    as: "user",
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
                { model: UserAddress, as: "ship_to", paranoid: false },
                { model: Return },
                { model: Refund },
                { model: CustomerReview }
            ],
            distinct: true,
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
        });

        // console.log("count:", count)
        
        const formattedorders = orders.map((order) => ({
            id: order.id,
            created_at: order.created_at,
            order_no: order.order_no,
            order_date: order.created_at,
            customer: order.user
                ? `${order.user.first_name} ${order.user.last_name}`
                : null,
            total_itmes: order.total_itmes,
            source: order.source,
            total_amount: order.total_amount,
            payment_status: order.payment_status,
            order_status: order.order_status,
            payment_status: order.payment_status,
            payment_mode: order.payment_mode == "cod" || order.payment_mode == "Cod"
                ? "COD"
                : order.payment_mode,
            delivery_status: "pending",
            ship_to: order.ship_to,
            is_refunded: order.is_refunded,
            courier: order.courier_name,
            awb_code: order.awb_code,
            order_details: order.order_details.map((detail) => ({
                id: detail.id,
                order_id: detail.order_id,
                product_id: detail.product_id,
                varient_id: detail.varient_id,
                total_qtn: detail.total_qtn,
                unit_price: detail.unit_price,
                total_amount: detail.total_amount,
                product: detail.products
                    ? {
                        id: detail.products.id,
                        title: detail.products.title,
                        slug: detail.products.slug,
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
            return: order.Return,
            refund: order.Refund,
            reviews: order.CustomerReviews
        }));

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                orders: formattedorders,
                totalRecords: count,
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

exports.view = async (reqParam, userId) => {
    try {
        const id = reqParam.id;

        // Fetch the order
        const order = await Order.findOne({
            where: { id },
            include: [
                {
                    model: User,
                    where: { id: userId },
                    required: true,
                    as: "user",
                    attributes: {
                        exclude: ["created_at", "updated_at", "password"],
                    },
                },
                {
                    model: UserAddress,
                    as: "bill_to",
                    attributes: { exclude: ["created_at", "updated_at"] },
                    paranoid: false,
                },
                {
                    model: UserAddress,
                    as: "ship_to",
                    attributes: { exclude: ["created_at", "updated_at"] },
                    paranoid: false,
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
                { model: Return },
                { model: Refund },
                { model: CustomerReview }
            ],
        });

        if (!order) {
            return {
                status: false,
                statusCode: 404,
                message: "Order not found.",
                data: {},
            };
        }

        // Extract all variant combination IDs for this order
        const allCombinationIds = order.order_details.flatMap((detail) => {
            const variant = detail.varients;
            const rawCombination = variant?.combination;
            if (!rawCombination) return [];
            try {
                return typeof rawCombination === "string"
                    ? JSON.parse(rawCombination)
                    : rawCombination;
            } catch {
                return [];
            }
        });
        const uniqueCombinationIds = [...new Set(allCombinationIds)];

        // Fetch attribute values & related attribute names
        const attributeValues = await AttributeValueModel.findAll({
            where: {
                id: { [Op.in]: uniqueCombinationIds },
            },
            include: [
                {
                    model: Attribute,
                    as: "attribute",
                    attributes: ["id", "name"],
                },
            ],
            attributes: ["id", "name", "color_code", "attribute_id"],
        });

        // Map attribute_value_id -> detailed object
        const attrValueMap = {};
        attributeValues.forEach((av) => {
            attrValueMap[av.id] = {
                id: av.id,
                name: av.name,
                color_code: av.color_code,
                attribute_name: av.attribute?.name || null,
            };
        });

        const isReturnAllowed = await helpers.checkReturnValidity({
            deliveryDate: order.delivery_date,
            type: order.payment_status,
            isReturned: order.Return
        });

        let walletDeduction;
        if (String(order.payment_mode).toLowerCase().includes("wallet")) {
            walletDeduction = await WalletTransaction.findOne({
                where: { type: "Deduction", order_id: order.id }
            });
        }

        // Final response with detailed combination objects
        const formattedOrder = {
            id: order.id,
            order_no: order.order_no,
            created_at: order.created_at,
            user_id: order.user_id,
            billing_address: order.billing_address,
            shipping_address: order.shiping_address,
            total_items: order.total_itmes,
            source: order.source,
            sub_total_amount: order.sub_total_amount,
            tax: order.tax,
            shipping_charges: order.shipping_charges,
            coupon_discount: order.coupon_discount,
            total_amount: order.total_amount,
            payment_status: order.payment_status,
            order_status: order.order_status,
            order_type: order.order_type,
            wallet_deduction: walletDeduction,
            payment_mode: order.payment_mode,
            utr_number: order.utr_number,
            user: order.user || null,
            bill_to: order.bill_to || null,
            ship_to: order.ship_to || null,
            order_placing_date: new Date(order.created_at),
            order_confirmation_date: new Date(order.order_processed_date_time),
            cancellation_reason: order.cancellation_reason,
            other_cancellation_reason: order.other_cancellation_reason,
            cancellation_date_time: order.cancellation_date_time,
            order_details: order.order_details.map((detail) => {
                let combinationIds = [];
                const variant = detail.varients;
                if (variant?.combination) {
                    try {
                        combinationIds =
                            typeof variant.combination === "string"
                                ? JSON.parse(variant.combination)
                                : variant.combination;
                    } catch {
                        combinationIds = [];
                    }
                }

                // Map to detailed combination data
                const combination = combinationIds
                    .map((id) => attrValueMap[id])
                    .filter(Boolean);

                return {
                    id: detail.id,
                    order_id: detail.order_id,
                    product_id: detail.product_id,
                    varient_id: detail.varient_id,
                    total_qtn: detail.total_qtn,
                    unit_price: detail.unit_price,
                    sub_total_amount: parseFloat(detail.total_qtn) * parseFloat(detail.unit_price),
                    total_amount: detail.total_amount,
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
                    variant: variant
                        ? {
                            id: variant.id,
                            name: variant.name,
                            sku: variant.sku,
                            price: variant.price,
                            stock_status: variant.stock_status,
                            combination: combination, // 🎯 Updated with detailed combination!
                        }
                        : null,
                };
            }),
            isReturnAllowed,
            return: order.Return,
            refund: order.Refund,
            reviews: order.CustomerReviews
        };

        return {
            status: true,
            statusCode: 200,
            message: "Order details fetched successfully.",
            data: { order: formattedOrder },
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

exports.fetchPrices = async ({ userId, data }) => {
    try {
        data.products = [];
        data.variants = [];

        if (data.singleProduct) {
            if (data.variantId) {
                data.variants.push({ product_id: data.productId, variant_id: data.variantId, quantity: 1 });
            } else {
                data.products.push({ product_id: data.productId, quantity: 1 });
            }
        } else {
            const cart = await Cart.findAll({
                where: { [Op.or]: [{ user_id: userId }, { plat_form_id: userId }] }
            });

            if (!cart.length) return {
                status: false,
                statusCode: 400,
                message: "Cart is empty!",
                data: {},
            };
            
            for (const cartItem of cart) {
                if (cartItem.varient_id) {
                    data.variants.push({ product_id: cartItem.product_id, variant_id: cartItem.varient_id, quantity: cartItem.total_qtn });
                } else {
                    data.products.push({ product_id: cartItem.product_id, quantity: cartItem.total_qtn });
                }
            }
        }

        const {
            subTotal,
            shippingCharges,
            totalTax,
            couponDisc,
            addDiscountAmount,
            orderPrice,
            appliedShippingCharge
        } = await adminOrderService.fetchCalculation(data);

        return {
            status: true,
            statusCode: 200,
            message: "Calculations fetched successfully.",
            data: {
                subTotal: subTotal?.toFixed(2),
                shippingCharges: shippingCharges?.toFixed(2),
                appliedShippingCharge,
                totalTax: totalTax?.toFixed(2),
                couponDiscount: couponDisc,
                addDiscountAmount: addDiscountAmount?.toFixed(2),
                walletAmount: data.wallet_deduction,
                orderPrice: orderPrice?.toFixed(2),
            },
        };
    } catch (error) {
        console.error("Order calculation error:", error);
        return {
            status: false,
            statusCode: error.statusCode || 500,
            message:
                error.statusCode == 500
                    ? "Something went wrong!"
                    : error.message,
            data: [],
        };
    }
};

exports.requestReturn = async (data, files) => {
    try {
        const placedOrder = await Order.findByPk(data.orderId, {
            // attributes: [ "id", "cancellation_reason", "order_status" ],
            include: [
                {
                    model: OrderDetail,
                    as: "order_details",
                },
                { model: Return },
            ],
        });

        if (!placedOrder)
            return {
                status: false,
                statusCode: 400,
                message: "Order ID not found!",
                data: {},
            };

        if (placedOrder.Return)
            return {
                status: false,
                statusCode: 400,
                message: "Order already returned!",
                data: {},
            };

        if (placedOrder.order_status != "delivered")
            return {
                status: false,
                statusCode: 400,
                message: "Only delivered orders can be returned!",
                data: {},
            };

        const images = [];

        for (let i = 0; i < files.length; i++) {
            try {
                const fileName =
                    process.env.RETURN_IMAGES_URL +
                    `Order_${placedOrder.id}_${i + 1}`;
                await helpers.uploadToS3(
                    files[i].buffer,
                    fileName,
                    "image/jpeg"
                );
                images.push(fileName);
            } catch (err) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Failed to upload images!",
                    data: {},
                };
            }
        }

        const creationData = {
            order_id: data.orderId,
            request_status: "Requested",
            shipment_status: "In-process",
            reason: data.reason,
            remark: data.remark,
            request_date_time: new Date(),
            images: images,
            refund_type: data.refundType,
            source: data.source || "Mobile",
        };

        const returnOrder = await Return.create(creationData);
        const user = await User.findByPk(placedOrder.user_id, { attributes: ["id", "first_name", "email"] });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(reqBody.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const message = returnRequest({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name,
            orderNum: placedOrder.order_no,
            orderId: placedOrder.id
        });

        helpers.sendMail({ to: user.email, subject: "Return Request", message });

        return {
            status: true,
            statusCode: 200,
            message: "Return requested successfully.",
            data: {},
        };
    } catch (error) {
        console.error("Return creation error:", error);

        if (error.statusCode == 350) {
            return {
                status: false,
                statusCode: 500,
                message: error.message
                    ? error.message
                    : "Something went wrong!",
                data: [],
            };
        }

        return {
            status: false,
            statusCode: 500,
            message:
                error.statusCode == 400
                    ? error.message
                    : "Something went wrong!",
            data: [],
        };
    }
};

exports.fetchTopSellingProducts = async (userId, platformId) => {
    try {
        let productIds = [];

        const homepage = await Homepage.findOne({ where: { Section_name: "SelectProduct" } });
        if(homepage) {
            productIds = Array.isArray(homepage.new_section_product_ids)
                ? homepage.new_section_product_ids.map(Number)
                : JSON.parse(homepage.new_section_product_ids).map(Number);
        }

        if (!productIds.length) {
            const topProducts = await OrderDetail.findAll({
                attributes: [
                    'product_id',
                    [sequelize.fn('COUNT', sequelize.col('product_id')), 'order_count']
                ],
                group: ['product_id'],
                order: [[sequelize.literal('order_count'), 'DESC']],
                // limit: 10,
                raw: true
            });
    
            productIds = topProducts.map(prod => prod.product_id);
        }

        const products = await Product.findAll({
            where: { id: productIds },
            attributes: ['id', 'title', 'thumbnail_image', 'price', "quantity", "compare_price", "slug"],
            order: [
                productIds.length ? [sequelize.literal(`FIELD(id, ${productIds.join(",")})`)] : ["id", "ASC"]
            ],
            raw: true,
        });

        const productMediaIds = products.map(prod => prod?.thumbnail_image).filter(Boolean);

        const mediaImages = await Media.findAll({
            where: { id: productMediaIds },
            attributes: ['id', 'name', [fn('CONCAT', process.env.AWS_URL, '/', col('file')), 'file']],
            raw: true,
        });

        // Sort products in top sold order
        const productsOrdered = productIds.map(id => {
            return products.find(prod => prod.id == id);
        });

        const ratingRows = await CustomerReview.findAll({
            where: { is_approved: true, product_id: productIds },
            attributes: [
                "product_id",
                [sequelize.fn("AVG", sequelize.col("rating")), "avgRating"],
                [sequelize.fn("COUNT", sequelize.col("id")), "totalReviews"]
            ],
            group: ["product_id"],
            raw: true
        });

        const ratingMap = new Map();
        ratingRows.forEach(r => {
            ratingMap.set(r.product_id, {
                avgRating: Number(r.avgRating) || 0,
                totalReviews: Number(r.totalReviews) || 0
            });
        });
        
        const carts = await Cart.findAll({ 
            where: { 
                ...(userId ? { user_id: userId } : { plat_form_id: platformId })
            }
        });

        const wishlists = await WishList.findAll({
            where: { platform_id: userId || platformId }
        });

        const mappedProducts = productsOrdered.map(prod => {
            const rating = ratingMap.get(prod.id) || { avgRating: 0, totalReviews: 0 };

            const cart = carts.find(row => row.product_id == prod.id);
            const wishlist = wishlists.find(row => row.product_id == prod.id);

            return {
                ...prod,
                media: mediaImages.find(image => prod.thumbnail_image == image.id),
                avg_rating: rating.avgRating,
                total_reviews: rating.totalReviews,
                cart_quantity: cart?.total_qtn || 0,
                wishlist: !!wishlist
            };
        });

        return {
            status: true,
            statusCode: 200,
            message: "Products fetched successfully.",
            data: mappedProducts,
        };
    } catch (error) {
        console.error("Error:", error);

        if (error.statusCode == 350) {
            return {
                status: false,
                statusCode: 500,
                message: error.message
                    ? error.message
                    : "Something went wrong!",
                data: [],
            };
        }

        return {
            status: false,
            statusCode: 500,
            message:
                error.statusCode == 400
                    ? error.message
                    : "Something went wrong!",
            data: [],
        };
    }
};

// This commented order creation sets orderStatus as "Processing" and creates shipment order for paid orders
// exports.singleProductOrderCreate = async (reqBody) => {
//     try {
//         const userId = reqBody.user_id;

//         const {
//             product_id,
//             varient_id,
//             total_qtn,
//             billing_address,
//             shiping_address,
//             source,
//             payment_status,
//             order_type,
//             payment_mode,
//             utr_number,
//         } = reqBody;

//         if (!product_id || !total_qtn) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "Product ID and quantity are required.",
//                 data: [],
//             };
//         }

//         const data = {
//             user_id: userId,
//             billing_address: reqBody.billing_address,
//             shipping_address: reqBody.shiping_address,
//             payment_status: reqBody.payment_status,
//             payment_mode: reqBody.payment_mode,
//             is_shipping_applicable: "1",
//             wallet_deduction: parseFloat(reqBody.wallet_deduction) || 0,
//             additionalDiscount: parseFloat(reqBody.additional_discount) || 0,
//             couponCode: reqBody.couponCode || null
//         };

//         data.products = [];
//         data.variants = [];

//         if (varient_id) {
//             data.variants.push({ product_id, variant_id: varient_id, quantity: Number(total_qtn) });
//         } else {
//             data.products.push({ product_id, quantity: Number(total_qtn) });
//         }

//         let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await fetchCalculation(data);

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

//             const orderStatus = reqBody.order_type == "fail"
//                 ? "failed"
//                 : data.payment_status == "Paid" || data.payment_status == "paid"
//                     ? "processing"
//                     : "pending";

//             var order = await Order.create(
//                 {
//                     order_no: formattedOrderNo,
//                     user_id: data.user_id, // Check if ID is valid
//                     billing_address: data.billing_address, //Check if valid
//                     shiping_address: data.shipping_address, //Check if valid
//                     total_itmes: products.length, // products.length + variants.length,
//                     source: reqBody.source,
//                     sub_total_amount: subTotalAmount,
//                     shipping_charges: shippingCharges,
//                     coupon_code_id_used: couponDisc.id,
//                     coupon_discount: couponDisc.amount,
//                     total_amount: totalAmount,
//                     payment_status: data.payment_status,
//                     order_status: orderStatus,
//                     order_type: reqBody.order_type == "fail" ? "fail" : "success",
//                     supply_type: supplyType,
//                     payment_mode: reqBody.payment_mode,
//                     utr_number: reqBody.utr_number,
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

//             // -----------------------------------------------------------

//             // If order is confirmed
//             if (data.payment_status == "Paid" || data.payment_status == "paid") {
//                 // Capturing razorpay payment
//                 // if (order.utr_number) {
//                 //     await helpers.capturePayment(order.utr_number);
//                 // }

//                 if (orderedVariantDetails.length)
//                     await restockVariantQty({
//                         placedOrder: order,
//                         orderDetails: orderedVariantDetails,
//                         action: "sub",
//                         remarks: "Sale",
//                         transaction,
//                     });
//                 if (orderedProductDetails.length)
//                     await restockProductQty({
//                         placedOrder: order,
//                         orderDetails: orderedProductDetails,
//                         action: "sub",
//                         remarks: "sale",
//                         transaction,
//                     });

//                 // CALLLING SHIPPING API HERE...
//                 const data = await createShipmentOrder({
//                     order,
//                     orderedVariantDetails,
//                     orderedProductDetails,
//                     type: "Order",
//                 });

//                 await order.update(
//                     {
//                         shipment_order_id: data.order_id,
//                         shipment_id: data.shipment_id,
//                         shipment_order_response: data,
//                     },
//                     { transaction }
//                 );
//             }

//             // Check balance is available and Deduct wallet amount
//             if (data.wallet_deduction > 0) {
//                 const balance = await walletTransactionService.getUserBalance({
//                     userId: userId,
//                 });
//                 if (balance < data.wallet_deduction)
//                     throw new Error("Insufficient wallet balance!");

//                 const walletData = {
//                     user_id: data.user_id,
//                     type: "Deduction",
//                     order_id: order.id,
//                     status: "Completed",
//                     amount: data.wallet_deduction,
//                     date: new Date(),
//                     remarks: null,
//                     created_by: reqBody.source,
//                 };

//                 await walletTransactionService.store(walletData, transaction);
//             }

//             await transaction.commit();
//         } catch (err) {
//             console.log("err:", err);
//             await transaction.rollback();
//             throw err;
//         }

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
//             message: "Something went wrong while placing the order.",
//             data: [],
//         };
//     }
// };

// This order creation sets orderStatus as "Pending" and does not create shipment order for any and all orders

exports.singleProductOrderCreate = async (reqBody) => {
    try {
        const userId = reqBody.user_id;

        const {
            product_id,
            varient_id,
            total_qtn,
            billing_address,
            shiping_address,
            source,
            payment_status,
            order_type,
            payment_mode,
            utr_number,
        } = reqBody;

        if (!product_id || !total_qtn) {
            return {
                status: false,
                statusCode: 400,
                message: "Product ID and quantity are required.",
                data: [],
            };
        }

        const data = {
            user_id: userId,
            billing_address: reqBody.billing_address,
            shipping_address: reqBody.shiping_address,
            payment_status: reqBody.payment_status,
            payment_mode: reqBody.payment_mode,
            is_shipping_applicable: "1",
            wallet_deduction: parseFloat(reqBody.wallet_deduction) || 0,
            additionalDiscount: parseFloat(reqBody.additional_discount) || 0,
            couponCode: reqBody.couponCode || null
        };

        data.products = [];
        data.variants = [];

        if (varient_id) {
            data.variants.push({ product_id, variant_id: varient_id, quantity: Number(total_qtn) });
        } else {
            data.products.push({ product_id, quantity: Number(total_qtn) });
        }

        let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await fetchCalculation(data);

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

            const orderStatus = reqBody.order_type == "fail"
                ? "failed"
                : "pending";

            var order = await Order.create(
                {
                    order_no: formattedOrderNo,
                    user_id: data.user_id, // Check if ID is valid
                    billing_address: data.billing_address, //Check if valid
                    shiping_address: data.shipping_address, //Check if valid
                    total_itmes: products.length, // products.length + variants.length,
                    source: reqBody.source,
                    sub_total_amount: subTotalAmount,
                    shipping_charges: shippingCharges,
                    coupon_code_id_used: couponDisc.id,
                    coupon_discount: couponDisc.amount,
                    total_amount: totalAmount,
                    payment_status: data.payment_status,
                    order_status: orderStatus,
                    order_type: reqBody.order_type == "fail" ? "fail" : "success",
                    supply_type: supplyType,
                    payment_mode: reqBody.payment_mode,
                    utr_number: reqBody.utr_number,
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

            const loyaltyPercentage = 1;
            const loyaltyPoints = Math.floor(subTotalAmount * loyaltyPercentage / 100);
            if (loyaltyPoints > 0) {
                const walletData = {
                    user_id: userId,
                    type: "Loyalty Points: Added",
                    order_id: order.id,
                    status: "Completed",
                    amount: loyaltyPoints,
                    date: new Date(),
                    remarks: null,
                    created_by: reqBody.source,
                };

                await walletTransactionService.store(walletData, transaction);
            }

            // -----------------------------------------------------------

            // If order is confirmed
            if (data.payment_status == "Paid" || data.payment_status == "paid") {
                // Capturing razorpay payment
                // if (order.utr_number) {
                //     await helpers.capturePayment(order.utr_number);
                // }

                if (orderedVariantDetails.length)
                    await restockVariantQty({
                        placedOrder: order,
                        orderDetails: orderedVariantDetails,
                        action: "sub",
                        remarks: "Sale",
                        transaction,
                    });
                if (orderedProductDetails.length)
                    await restockProductQty({
                        placedOrder: order,
                        orderDetails: orderedProductDetails,
                        action: "sub",
                        remarks: "sale",
                        transaction,
                    });

                // CALLLING SHIPPING API HERE...
                // const data = await createShipmentOrder({
                //     order,
                //     orderedVariantDetails,
                //     orderedProductDetails,
                //     type: "Order",
                // });

                // await order.update(
                //     {
                //         shipment_order_id: data.order_id,
                //         shipment_id: data.shipment_id,
                //         shipment_order_response: data,
                //     },
                //     { transaction }
                // );
            }

            // Check balance is available and Deduct wallet amount
            if (data.wallet_deduction > 0) {
                const balance = await walletTransactionService.getUserBalance({
                    userId: userId,
                });
                if (balance < data.wallet_deduction)
                    throw new Error("Insufficient wallet balance!");

                const walletData = {
                    user_id: data.user_id,
                    type: "Deduction",
                    order_id: order.id,
                    status: "Completed",
                    amount: data.wallet_deduction,
                    date: new Date(),
                    remarks: null,
                    created_by: reqBody.source,
                };

                await walletTransactionService.store(walletData, transaction);
            }

            await transaction.commit();
        } catch (err) {
            // console.log("err:", err);
            await transaction.rollback();
            throw err;
        }

        // Creating invoice and email message and SMS
        const { invoiceBuffer, orderDetails } = await adminOrderService.createInvoice(order.id, true);
        const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + order.id + ".pdf";
        // console.log("orderDetails:", orderDetails);
        await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
        await order.update({ invoice: invoiceFileName });

        // console.log("orderDetails:", orderDetails)

        const productsForEmail = orderDetails.map((order) => {
            // console.log("order:", order)
            return `
                <tr>
                    <td>${ order.index }</td>
                    <td>${ order.description }</td>
                    <td>₹ ${ parseFloat(String(order.totalAmount).split(" ")[1].replace(",", "")) / parseFloat(order.quantity) }</td>
                    <td>${ order.quantity }</td>
                    <td>${ order.totalAmount }</td>
                </tr>
            `;
        });

        // console.log("productsForEmail:------------------>", productsForEmail)

        const user = await User.findByPk(userId, { attributes: ["first_name", "email", "mobile_number"] });
        let email = user.email;
        if (!email) {
            const shippingAddress = UserAddress.findByPk(reqBody.shiping_address, { attributes: ["email"] });
            email = shippingAddress.email;
        }

        const message = orderConfirmation({
            baseUrl: process.env.WEB_BASE_URL,
            name: user.first_name,
            products: productsForEmail,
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

        // Send SMS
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
            message: "Something went wrong while placing the order.",
            data: [],
        };
    }
};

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
            const productsWithTax = await getProductsWithTaxes({ productIds });
            products = products.map((product) => ({
                ...product,
                ...productsWithTax.find((p) => product.product_id == p.id),
            }));
            productMap = await getMappedProducts(products);
        }

        if (variants.length) {
            const variantsProductIds = variants.map(
                (variant) => variant.product_id
            );
            const variantsWithTax = await getProductsWithTaxes({
                productIds: variantsProductIds,
            });
            variants = variants.map((variant) => ({
                ...variant,
                ...variantsWithTax.find((p) => variant.product_id == p.id),
            }));
            variantMap = await getMappedVariants(variants);
        }

        const tax = await GlobalTax.findOne({
            attributes: ["is_exclusive"],
            raw: true
        });

        const isTaxExclusive = tax?.is_exclusive ? true : false;

        const additionalDiscount = parseFloat(data.additionalDiscount || 0);

        let orderPrice = 0;
        let addDiscountAmount = 0;
        let totalTax = 0;
        let subTotalAmount = 0;

        // Validate all products
        for (const product of products) {
            const variant = productMap.get(product.product_id);

            if (!variant || parseFloat(variant.quantity) < parseFloat(product.quantity)) {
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

            const tax = variant.tax == "yes"
                ? isTaxExclusive
                    ? (subTotal * parseFloat(product.igstRate)) / 100
                    : (subTotal * parseFloat(product.igstRate)) / (100 + parseFloat(product.igstRate))
                : 0;

            product.amount = parseFloat(variant.price || 0);
            product.subTotal = subTotal;
            product.tax = tax;
            product.total_amount = isTaxExclusive ? subTotal + tax : subTotal;

            orderPrice = isTaxExclusive ? orderPrice + subTotal + tax : orderPrice + subTotal;
            totalTax += tax;
            subTotalAmount += subTotal;
        }

        for (const product of variants) {
            const variant = variantMap.get(
                `${product.product_id}_${product.variant_id}`
            );

            if (!variant || parseFloat(variant.stack_quantity) < parseFloat(product.quantity)) {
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

            const tax = variant.tax == "yes"
                ? isTaxExclusive
                    ? (subTotal * parseFloat(product.igstRate)) / 100
                    : (subTotal * parseFloat(product.igstRate)) / (100 + parseFloat(product.igstRate))
                : 0;

            // console.log("tax:", tax);

            product.amount = parseFloat(variant.price || 0);
            product.subTotal = subTotal;
            product.tax = tax;
            product.total_amount = isTaxExclusive ? subTotal + tax : subTotal;

            orderPrice = isTaxExclusive ? orderPrice + subTotal + tax : orderPrice + subTotal;
            totalTax += tax;
            subTotalAmount += subTotal;
        }

        const couponDisc = { id: null, amount: 0 };
        if (data.couponCode) {
            const couponDiscount = await adminOrderService.getCouponDiscount(data.couponCode, orderPrice);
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
                : (parseFloat(couponDiscount?.amount || 0) * parseFloat(orderPrice || 0)) / 100;

            couponDisc.id = data.couponCode;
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

        // console.log("couponDisc:", couponDisc)

        const supplyType = data.shipping_address
            ? await getSupplyType(data.shipping_address)
            : "Intra-State";

        let shippingCharges = {};
        if (Number(data.is_shipping_applicable)) {
            shippingCharges = await getShippingCharges({
                cod: String(data.payment_mode || "").toLowerCase() == "cod" ? true : false,
                prepaid: String(data.payment_status || "").toLowerCase() == "paid" ? true : false,
                orderPrice,
                supplyType,
            });

            orderPrice += shippingCharges.price;
        }

        const walletDeduction = parseFloat(data.wallet_deduction || 0);
        if (walletDeduction) {
            orderPrice -= walletDeduction;
        }

        // console.log("totalTax:", totalTax)
        // console.log("Math.round(totalTax):", Math.round(totalTax))

        return {
            products,
            variants,
            subTotal: subTotalAmount,
            shippingCharges: shippingCharges.price,
            additionalDiscount,
            couponDisc,
            addDiscountAmount,
            totalTax: Math.round(totalTax),
            orderPrice: Math.round(orderPrice),
            supplyType,
            appliedShippingCharge: shippingCharges?.appliedShippingCharge
        };
    } catch (err) {
        throw err;
    }
};

exports.checkShippingServiceAvailability = async ({ userAddressId, pin, warehouseId, cod, userId, singleProduct, productId, variantId }) => {
    try {
        let products;

        if (singleProduct) {
            products = [{
                product_id: productId,
                variant_id: variantId,
                quantity: 1
            }];
        } else {
            const cart = await Cart.findAll({
                where: { user_id: userId },
                raw: true
            });
    
            products = cart.map(item => ({
                product_id: item.product_id,
                variant_id: item.varient_id,
                quantity: item.total_qtn
            }));
        }

        // console.log("userAddressId:", userAddressId)

        const data = await adminOrderService.checkShippingServiceAvailability({ userAddressId, userPin: pin, warehouseId, cod, userId, products });
        // console.log("Data:", data?.data?.data?.data)
        if (!data?.data?.data?.data?.available_courier_companies?.length) {
            return {
                status: true,
                statusCode: 200,
                message: "Serviceability fetched successfully.",
                data: { error: "No Couriers available!", message: "No Couriers Available!" },
            };
        }

        const { recommended_courier_company_id, available_courier_companies } = data?.data?.data?.data;

        let courierCompany = available_courier_companies.find( company => company.courier_company_id == recommended_courier_company_id );
        if (!courierCompany) courierCompany = available_courier_companies[0];

        return {
            status: true,
            statusCode: 200,
            message: "Serviceability fetched successfully.",
            data: { error: null, data: courierCompany },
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

        // 1. Try exact match first
        let charge = shippingCharges.find(charge =>
            charge.cash_on_delivery == cod &&
            charge.out_of_state == outOfState &&
            (charge.min_order_price == null || parseFloat(charge.min_order_price) <= orderPrice) &&
            (charge.max_order_price == null || parseFloat(charge.max_order_price) >= orderPrice)
        );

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

// This commented order creation sets orderStatus as "Processing" and creates shipment order for paid orders
// exports.CreateOrder = async (reqBody) => {
//     try {
//         const userId = reqBody.user_id;

//         const cartItems = await Cart.findAll({
//             where: { user_id: userId },
//         });

//         if (cartItems.length === 0) {
//             return {
//                 status: false,
//                 statusCode: 400,
//                 message: "No items found.",
//                 data: [],
//             };
//         }

//         const data = {
//             user_id: userId,
//             billing_address: reqBody.billing_address,
//             shipping_address: reqBody.shiping_address,
//             payment_status: reqBody.payment_status,
//             payment_mode: reqBody.payment_mode,
//             is_shipping_applicable: true,
//             wallet_deduction: parseFloat(reqBody.wallet_deduction || 0),
//             additionalDiscount: parseFloat(reqBody.additional_discount || 0),
//             couponCode: reqBody.couponCode || null
//         };

//         data.variants = [];
//         data.products = [];

//         // Check stock availability
//         for (const cartItem of cartItems) {
//             if (cartItem.varient_id) {
//                 data.variants.push({
//                     product_id: cartItem.product_id,
//                     variant_id: cartItem.varient_id,
//                     quantity: Number(cartItem.total_qtn),
//                 });
//             } else {
//                 data.products.push({
//                     product_id: cartItem.product_id,
//                     quantity: Number(cartItem.total_qtn),
//                 });
//             }
//         }

//         let { products, variants, orderPrice, shippingCharges, supplyType, couponDisc, totalTax, subTotal } = await fetchCalculation(data);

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

//             const orderStatus = reqBody.order_type == "fail"
//                 ? "failed"
//                 : data.payment_status == "Paid" || data.payment_status == "paid"
//                     ? "processing"
//                     : "pending";

//             var order = await Order.create(
//                 {
//                     order_no: formattedOrderNo,
//                     user_id: data.user_id, // Check if ID is valid
//                     billing_address: data.billing_address, //Check if valid
//                     shiping_address: data.shipping_address, //Check if valid
//                     total_itmes: products.length + variants.length,
//                     source: reqBody.source,
//                     sub_total_amount: subTotalAmount,
//                     coupon_code_id_used: couponDisc.id,
//                     coupon_discount: couponDisc.amount,
//                     shipping_charges: shippingCharges,
//                     total_amount: totalAmount,
//                     payment_status: data.payment_status,
//                     order_status: orderStatus,
//                     order_type: reqBody.order_type == "fail" ? "fail" : "success",
//                     supply_type: supplyType,
//                     payment_mode: reqBody.payment_mode,
//                     utr_number: reqBody.utr_number,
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

//             // -----------------------------------------------------------

//             // If order is confirmed
//             if (data.payment_status == "Paid" || data.payment_status == "paid") {
//                 // Capturing razorpay payment
//                 // if (order.utr_number) {
//                 //     await helpers.capturePayment(order.utr_number);
//                 // }

//                 if (orderedVariantDetails.length)
//                     await restockVariantQty({
//                         placedOrder: order,
//                         orderDetails: orderedVariantDetails,
//                         action: "sub",
//                         remarks: "Sale",
//                         transaction,
//                     });
//                 if (orderedProductDetails.length)
//                     await restockProductQty({
//                         placedOrder: order,
//                         orderDetails: orderedProductDetails,
//                         action: "sub",
//                         remarks: "sale",
//                         transaction,
//                     });

//                 // CALLLING SHIPPING API HERE...
//                 const data = await createShipmentOrder({
//                     order,
//                     orderedVariantDetails,
//                     orderedProductDetails,
//                     type: "Order",
//                 });

//                 await order.update(
//                     {
//                         shipment_order_id: data.order_id,
//                         shipment_id: data.shipment_id,
//                         shipment_order_response: data,

//                         order_processed_date_time: new Date()
//                     },
//                     { transaction }
//                 );
//             }

//             // Check balance is available and Deduct wallet amount
//             if (data.wallet_deduction > 0) {
//                 const balance = await walletTransactionService.getUserBalance({
//                     userId: userId,
//                 });
//                 if (balance < data.wallet_deduction)
//                     throw new Error("Insufficient wallet balance!");

//                 const walletData = {
//                     user_id: data.user_id,
//                     type: "Deduction",
//                     order_id: order.id,
//                     status: "Completed",
//                     amount: data.wallet_deduction,
//                     date: new Date(),
//                     remarks: null,
//                     created_by: reqBody.source,
//                 };

//                 await walletTransactionService.store(walletData, transaction);
//             }

//             if (reqBody.order_type != "fail") {
//                 await Cart.destroy({
//                     where: { user_id: userId },
//                 }, { transaction });
//             }

//             await transaction.commit();
//         } catch (err) {
//             // console.log("err:", err);
//             await transaction.rollback();
//             throw err;
//         }

//         // Creating invoice and email message and SMS
//         if (reqBody.payment_status == "Paid" || reqBody.payment_status == "paid") {
//             const { invoiceBuffer, orderDetails } = await adminOrderService.createInvoice(order.id, true);
//             const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + order.id + ".pdf";
//             // console.log("orderDetails:", orderDetails);
//             await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
//             await order.update({ invoice: invoiceFileName });

//             // console.log("orderDetails:", orderDetails)
    
//             const products = orderDetails.map((order) => {
//                 // console.log("order:", order)
//                 return `
//                     <tr>
//                         <td>${ order.index }</td>
//                         <td>${ order.description }</td>
//                         <td>₹ ${ parseFloat(String(order.totalAmount).split(" ")[1].replace(",", "")) / parseFloat(order.quantity) }</td>
//                         <td>${ order.quantity }</td>
//                         <td>${ order.totalAmount }</td>
//                     </tr>
//                 `;
//             });
    
//             // console.log("Products:------------------>", products)
    
//             const user = await User.findByPk(userId, { attributes: ["first_name", "email"] });
//             let email = user.email;
//             if (!email) {
//                 const shippingAddress = UserAddress.findByPk(reqBody.shiping_address, { attributes: ["email"] });
//                 email = shippingAddress.email;
//             }
    
//             const message = orderConfirmation({
//                 baseUrl: process.env.WEB_BASE_URL,
//                 name: user.first_name,
//                 products,
//                 subTotal: order.sub_total_amount,
//                 couponDiscount: order.coupon_discount,
//                 shippingCharge: order.shipping_charges,
//                 totalAmount: order.total_amount,
//                 paymentStatus: order.payment_status == "Paid" || order.payment_status == "paid" ? "Prepaid" : "Unpaid",
//                 paymentMode: order.payment_mode,
//                 orderId: order.id,
//                 orderNum: order.order_no
//             });
    
//             helpers.sendMail({
//                 to: email,
//                 subject: "Order Confirmation",
//                 message,
//                 attachment: true,
//                 buffer: invoiceBuffer,
//                 fileName: "Invoice.pdf"
//             });

//             // Send SMS
//             const templateId = process.env.SMS_ORDER_PLACED_TEMPLATE_ID;
//             await helpers.sendSMS({
//                 templateId,
//                 userId: order.user_id,
//                 variables: {
//                     var1: "name",                                 // name
//                     var2: order.order_no
//                 },
//                 shippingAddressId: order.shiping_address,
//             });
//         }

//         return {
//             status: true,
//             statusCode: 200,
//             message: reqBody.order_type == "fail"
//                 ? "Failed order logged successfully"
//                 : "Order placed successfully.",
//             data: order,
//         };
//     } catch (error) {
//         // console.error("Order creation error:", error);
//         return {
//             status: false,
//             statusCode: error.statusCode || 500,
// 			message:
//                 error.statusCode == 500
//                     ? "Something went wrong"
//                     : error.message,
// 				data: [],
//         };
//     }
// };

const orderService = require("../../services/Frontend/orderService");
const adminOrderService = require("../../services/Admin/orderService");
const walletTransactionService = require("../../services/Admin/walletTransactionService");
const { response } = require("../../config/helpers");
const helpers = require("../../config/helpers.js");
const Order = require("../../models/orderModel");

exports.createOrder = async (req, res, next) => {
    try {
        req.body.user_id=req.id
        const order = await orderService.CreateOrder(req.body);
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.singleOrder = async (req, res, next) => {
    try {
        req.body.user_id = req.id;
        const order = await orderService.singleProductOrderCreate(req.body);
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
         
        next(err);
    }
};

exports.myOrder = async (req, res, next) => {
    try {
        req.query.user_id = req.id;
        const order = await orderService.myOrder(req.query);
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.view = async (req, res, next) => {
    try {
        const userId = req.id;
        const order = await orderService.view(req.params, userId);
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.cancelOrder = async (req, res, next) => {
    try {
        const orderId = req.body.id;

        const data = {
            cancellationReason: req.body.cancellationReason,
            otherCancellationReason: req.body.otherCancellationReason || null,
            refundType: req.body.refundType                             // Only for paid orders
        };
        
        const order = await adminOrderService.cancelOrder({data, orderId});
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.returnOrder = async (req, res, next) => {
    try {
        // console.log("req.files:", req.files)
        const files = req.files || [];
        const data = {
            orderId: req.body.orderId,
            reason: req.body.reason,
            remark: req.body.remark,
            refundType: req.body.refundType,
        };

        // console.log("files:", files)

        const orderReturn = await orderService.requestReturn(data, files);
        if (orderReturn.status) {
            return response(
                res,
                req,
                orderReturn?.statusCode,
                true,
                orderReturn?.message,
                orderReturn?.data
            );
        } else {
            return response(res, req, orderReturn?.statusCode, false, orderReturn?.message, orderReturn?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.checkShippingServiceAvailability = async (req, res, next) => {
    try {
        const userAddressId = req.body.userAddressId || null;
        const pin = req.body.pin || null;
        const warehouseId = req.body.warehouse_id || null;
        const cod = req.body.cod || 0;
        const userId = req.id || req.body.userId;
        const singleProduct = Boolean(req.body.singleProduct);
        const productId = req.body.productId;
        const variantId = req.body.variantId;

        const order = await orderService.checkShippingServiceAvailability({ userAddressId, pin, warehouseId, cod, userId, singleProduct, productId, variantId });
        // console.log("Order----------->>>: ", order)
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.trackDeliveryManual = async (req, res, next) => {
    try {
        const id = req.body.id;
        const type = req.body.type;

        const order = await adminOrderService.trackDeliveryManual({ id, type });
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.fetchPrices = async (req, res, next) => {
    try {
        const userId = req.id || req.body.platform_id;
        // console.log("req.body:", req.body)

        const data = {
            shipping_address: req.body.shippingAddressId || null,
            is_shipping_applicable: true,
            wallet_deduction: parseFloat(req.body.walletDeduction || 0),
            additionalDiscount: parseFloat(req.body.additionalDiscount || 0),
            payment_mode: req.body.payment_mode || 0,
            payment_status: req.body.payment_status || 1,
            couponCode: req.body.couponCode || null,
            singleProduct: Boolean(req.body.singleProduct),
            productId: req.body.productId,
            variantId: req.body.variantId
        };

        const calculation = await orderService.fetchPrices({ userId, data });

        // console.log("calculation", calculation)
        if (calculation.status) {
            return response(
                res,
                req,
                calculation?.statusCode,
                true,
                calculation?.message,
                calculation?.data
            );
        } else {
            return response(res, req, calculation?.statusCode, false, calculation?.message, calculation?.data);
        }
    } catch (err) {
        return response(res, req, err.statusCode || 500, false, err.message, {});
    }
};

exports.getWalletBalance = async (req, res, next) => {
    try {
        const userId = req.id;
        const userBalance = await walletTransactionService.getUserBalance({ userId });
        if (userBalance.status) {
            return response(
                res,
                req,
                userBalance?.statusCode,
                true,
                userBalance?.message,
                userBalance?.data
            );
        } else {
            return response(res, req, userBalance?.statusCode, false, userBalance?.message, userBalance?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.getWalletTransactions = async (req, res, next) => {
    try {
        const userId = req.id;
        const userBalance = await walletTransactionService.transactions({ userId });
        if (userBalance.status) {
            return response(
                res,
                req,
                userBalance?.statusCode,
                true,
                userBalance?.message,
                userBalance?.data
            );
        } else {
            return response(res, req, userBalance?.statusCode, false, userBalance?.message, userBalance?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.createInvoice = async (req, res, next) => {
    try {
        const orderId = req.body.id;
        const invoice = Order.findByPk(orderId, { attributes: ["invoice"] })

        let invoiceUrl = "";
        let invoiceBuffer;
        if (!invoice.invoice) {
            invoiceBuffer = await adminOrderService.createInvoice(orderId);
            const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + orderId;
            await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
            await Order.update({ invoice: invoiceFileName }, { where: { id: orderId } });

            invoiceUrl = process.env.AWS_URL + "/" + invoiceFileName;
        } else {
            invoiceUrl = process.env.AWS_URL + "/" + invoice.invoice;
        }

        return response(
            res,
            req,
            200,
            true,
            "Uploaded succesfully",
            { invoiceUrl }
        );
        
    } catch (err) {
        next(err);
    }
};

exports.fetchTopSellingProducts = async (req, res, next) => {
    try {
        const userId = req.id; 
        const platformId = req.query.platform_id;
        // console.log("userId:", userId)
        const userBalance = await orderService.fetchTopSellingProducts(userId, platformId);
        return response(
            res,
            req,
            userBalance?.statusCode,
            true,
            userBalance?.message,
            userBalance?.data
        );

    } catch (err) {
        next(err);
    }
};

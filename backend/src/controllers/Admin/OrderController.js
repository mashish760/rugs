const orderService = require("../../services/Admin/orderService");
const { response } = require("../../config/helpers");
const helpers = require("../../config/helpers.js");
const Order = require("../../models/orderModel.js");

exports.list = async (req, res, next) => {
    try {
        const order = await orderService.list(req.query);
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

exports.store = async (req, res, next) => {
    try {
        const productsAndVariants = Array.isArray(req.body.products)
            ? req.body.products
            : JSON.parse(req.body.products);

        const data = {
            productsAndVariants: productsAndVariants,
            user_id: req.body.userId,
            billing_address: req.body.billingAddressId,
            shipping_address: req.body.shippingAddressId,
            total_itmes: productsAndVariants.length,
            payment_status: req.body.paymentStatus,
            is_shipping_applicable: req.body.isShippingApplicable || 1,
            payment_mode: req.body.paymentMode,
            wallet_deduction: parseFloat(req.body.walletDeduction || 0),
            utr_number: req.body.utrNumber,
            additionalDiscount: req.body.additionalDiscount,
            couponCode: req.body.couponCode || null
            // delivery_partner: req.body.deliveryPartner, // delete this for paid orders
        };

        const order = await orderService.createOrder(data);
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
        return {
            status: false,
            statusCode: err.statusCode || 500,
			message:
                err.statusCode == 500
                    ? "Something went wrong"
                    : err.message,
				data: [],
        };    }
};

exports.confirm = async (req, res, next) => {
    try {
        // console.log("id:", req.body.id)
        // console.log("req.body.products:", req.body.products)
        const orderId = req.body.id;

        const data = {
            payment_status: req.body.paymentStatus,
            is_shipping_applicable: req.body.isShippingApplicable || 1,
            payment_mode: req.body.paymentMode,
            utr_number: req.body.utrNumber,
            pickupLocation: req.body.pickupLocation
        };

        const order = await orderService.confirmOrder({ data, orderId });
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

exports.cancel = async (req, res, next) => {
    try {
        const orderId = req.body.id;

        const data = {
            cancellationReason: req.body.cancellationReason,
            otherCancellationReason: req.body.otherCancellationReason || null,
            refundType: req.body.refundType                             // Only for paid orders
        };

        const order = await orderService.cancelOrder({ data, orderId });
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

exports.reject = async (req, res, next) => {
    try {
        const orderId = req.body.id;
        const data = {
            rejectionReason: req.body.rejectionReason,
            otherRejectReason: req.body.otherRejectReason || null,
        };

        const order = await orderService.rejectOrder({ data, orderId });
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

exports.confirmPickup = async (req, res, next) => {
    try {
        const orderId = req.body.id;

        const order = await orderService.confirmPickup({ orderId });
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

exports.trackDelivery = async (req, res, next) => {
    try {
        const data = req.body;

        // console.log("Request headers:", req.headers);
        // console.log("Request BODY:", req.body);

        const order = await orderService.trackDelivery({ data });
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

        const order = await orderService.trackDeliveryManual({ id, type });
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

exports.checkShippingServiceAvailability = async (req, res, next) => {
    try {
        const userAddressId = req.body.userAddressId;
        const warehouseId = req.body.warehouse_id || null;
        const cod = req.body.cod || 0;
        const products = Array.isArray(req.body.products)
            ? req.body.products
            : JSON.parse(req.body.products);

        // console.log("products:", products)

        const order = await orderService.checkShippingServiceAvailability({ userAddressId, warehouseId, cod, products });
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

// exports.fetchPrices = async (req, res, next) => {
//     try {
//         const productsAndVariants = Array.isArray(req.body.products)
//             ? req.body.products
//             : JSON.parse(req.body.products);

//         const data = {
//             productsAndVariants,
//             shipping_address: req.body.shippingAddressId || null,
//             is_shipping_applicable: req.body.isShippingApplicable || false,
//             // wallet_deduction: parseFloat(req.body.walletDeduction || 0),
//             additionalDiscount: req.body.additionalDiscount || 0,
//             iswalletcharge: req.body.iswalletcharge || 0,
//             userId: req.body.userId || 0,
//         };

//         const calculation = await orderService.fetchPrices({ data });

//         // console.log("calculation", calculation)
//         if (calculation.status) {
//             return response(
//                 res,
//                 req,
//                 calculation?.statusCode,
//                 true,
//                 calculation?.message,
//                 calculation?.data
//             );
//         } else {
//             return response(res, req, calculation?.statusCode, false, calculation?.message, calculation?.data);
//         }
//     } catch (err) {
//         next(err);
//     }
// };

exports.fetchPrices = async (req, res, next) => {
    try {
        const productsAndVariants = Array.isArray(req.body.products)
            ? req.body.products
            : JSON.parse(req.body.products);

        const data = {
            productsAndVariants,
            shipping_address: req.body.shippingAddressId || null,
            is_shipping_applicable: req.body.isShippingApplicable || 1,
            wallet_deduction: parseFloat(req.body.walletDeduction || 0),
            additionalDiscount: req.body.additionalDiscount || 0,
            iswalletcharge: req.body.iswalletcharge || 0,
            userId: req.body.userId || 0,
            couponCode: req.body.couponCode || null,
            payment_mode: req.body.paymentMode,
            payment_status: req.body.paymentStatus
        };

        const calculation = await orderService.fetchPrices({ data });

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
        // console.log("err:", err)
        if (err.statusCode) return response(res, req, err?.statusCode, false, err?.message, err?.data);
        next(err);
    }
};

exports.view = async (req, res, next) => {
    try {
        const order = await orderService.view(req.params);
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

exports.createInvoice = async (req, res, next) => {
    try {
        const orderId = req.body.id;
        const invoice = Order.findByPk(orderId, { attributes: ["invoice"] });

        // let invoiceUrl = "";
        // let invoiceBuffer;
        // if (!invoice.invoice) {
        //     invoiceBuffer = await orderService.createInvoice(orderId);
        //     const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + orderId;
        //     await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
        //     await Order.update({ invoice: invoiceFileName }, { where: { id: orderId } });

        //     invoiceUrl = process.env.AWS_URL + "/" + invoiceFileName;
        // } else {
        //     invoiceUrl = process.env.AWS_URL + "/" + invoice.invoice;
        // }

        const invoiceBuffer = await orderService.createInvoice(orderId);
        const invoiceFileName = process.env.INVOICEDIRECTORY + "/" + "Invoice-" + orderId;
        await helpers.uploadToS3(invoiceBuffer, invoiceFileName, "application/pdf");
        await Order.update({ invoice: invoiceFileName }, { where: { id: orderId } });

        const invoiceUrl = process.env.AWS_URL + "/" + invoiceFileName;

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

exports.salesReport = async (req, res, next) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const fromDate = req.query.fromDate ? new Date(req.query.fromDate) : null;
        const toDate = req.query.toDate ? new Date(req.query.toDate) : null;
        const order_status = req.query.order_status ? req.query.order_status : null;

        const order = await orderService.salesReport({ page, pageSize, fromDate, toDate, order_status });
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

exports.dashboardData = async (req, res, next) => {
    try {
        const order = await orderService.dashboardData();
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

exports.dashboardDataForB2b = async (req, res, next) => {
    try {
        const order = await orderService.dashboardDataForB2b();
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

exports.getAuthTokenForShipment = async (req, res, next) => {
    try {
        const order = await orderService.getAuthTokenForShipment();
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

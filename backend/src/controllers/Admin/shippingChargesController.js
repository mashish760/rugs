const { response } = require("../../config/helpers");
const shippingChargeService = require("../../services/Admin/shippingChargeService");

exports.store = async (req, res, next) => {
    try {
        const data = {
            charge_name: req.body.name,
            delivery_description: req.body.description || null,
            price: req.body.price,
            cash_on_delivery: req.body.cashOnDelivery,
            prepaid: req.body.prepaid,
            out_of_state: req.body.outOfState,
            min_order_price: req.body.minPrice || null,
            max_order_price: req.body.maxPrice || null
        };

        // console.log("data:", data)

        const result = await shippingChargeService.store(data);
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const id = req.body.id;
        const data = {
            charge_name: req.body.name,
            delivery_description: req.body.description || null,
            price: req.body.price,
            cash_on_delivery: req.body.cashOnDelivery,
            prepaid: req.body.prepaid,
            out_of_state: req.body.outOfState,
            min_order_price: req.body.minPrice || null,
            max_order_price: req.body.maxPrice || null,
        };

        const result = await shippingChargeService.update({ id, data });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.list = async (req, res, next) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const id = req.query.id || null;

        const result = await shippingChargeService.list({ page, pageSize, id });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

exports.delete = async (req, res, next) => {
    try {
        const shippingChargeId = req.body.id;
        const result = await shippingChargeService.delete(shippingChargeId);
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};

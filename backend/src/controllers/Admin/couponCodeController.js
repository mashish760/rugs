const couponCodeService = require("../../services/Admin/couponCodeService");
const { response } = require("../../config/helpers");
const CouponCode = require("../../models/couponCodeModel");

exports.store = async (req, res, next) => {
    try {
        const endDate = new Date(req.body.endDate);
        endDate.setHours(23, 59, 59);

        const data = {
            code: req.body.code,
            type: req.body.type,
            amount: req.body.amount,
            status: req.body.status || 1,
            heading: req.body.heading,
            description: req.body.description,
            start_date: new Date(req.body.startDate),
            end_date: endDate,
            image_id: req.body.imageId,
            max_amount: req.body.maxAmount || null,
            min_order_amount: req.body.minOrderAmount || null,
            // product_ids: Array.isArray(req.body.productIds)
            //     ? req.body.productIds
            //     : JSON.parse(req.body.productIds),
        };

        const couponCode = await couponCodeService.store(data);
        if (couponCode.status) {
            return response(
                res,
                req,
                couponCode?.statusCode,
                true,
                couponCode?.message,
                couponCode?.data
            );
        } else {
            return response(res, req, couponCode?.statusCode, false, couponCode?.message, couponCode?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const couponCodeId = req.body.id;

        const data = {
            status: req.body.status || 1,
            heading: req.body.heading,
            description: req.body.description,
            start_date: req.body.startDate ? new Date(req.body.startDate) : undefined,
            end_date: req.body.endDate ? new Date(req.body.endDate) : undefined,
            image_id: req.body.imageId,
        };

        const couponCode = await couponCodeService.update({ data, couponCodeId });
        if (couponCode.status) {
            return response(
                res,
                req,
                couponCode?.statusCode,
                true,
                couponCode?.message,
                couponCode?.data
            );
        } else {
            return response(res, req, couponCode?.statusCode, false, couponCode?.message, couponCode?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.list = async (req, res, next) => {
    try {
        const onlyEligible = Boolean(req.query.only_eligible);
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 1000);
        const id = req.query.id || null;
        
        const couponCodes = await couponCodeService.list({ page, pageSize, id, onlyEligible });
        if (couponCodes.status) {
            return response(
                res,
                req,
                couponCodes?.statusCode,
                true,
                couponCodes?.message,
                couponCodes?.data
            );
        } else {
            return response(res, req, couponCodes?.statusCode, false, couponCodes?.message, couponCodes?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.delete = async ( req, res, next ) => {
    try {
        const couponCodeId = req.body.id;
        const result = await couponCodeService.delete({ couponCodeId });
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

exports.toggleStatus = async ( req, res, next ) => {
    try {
        const id = req.body.id;
        if (!id) throw new Error("Coupon Code ID is required!");

        const result = await couponCodeService.toggleStatus({ id });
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

const { response } = require("../../config/helpers");
const customerReviewService = require("../../services/Admin/customerReviewService");

exports.store = async ( req, res, next ) => {
    try {
        const data = {
            product_ids: Array.isArray(req.body.productIds)
                ? req.body.productIds
                : JSON.parse(req.body.productIds),
            review: req.body.review,
            media_ids: req.body.mediaIds
                ? Array.isArray(req.body.mediaIds)
                    ? req.body.mediaIds
                    : JSON.parse(req.body.mediaIds)
                : null,
            customer_id: req.body.customerId || null,
            customer_name: req.body.customerName || null,
            rating: req.body.rating,
            is_approved: req.body.isApproved
        };
        const result = await customerReviewService.store(data);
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

exports.list = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const id = req.query.id || null;
        const search = req.query.search || undefined;

        const result = await customerReviewService.list({ page, pageSize, id,search });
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

exports.update = async ( req, res, next ) => {
    try {
        const customerReviewId = req.body.id;
        const data = {
            product_ids: Array.isArray(req.body.productIds)
                ? req.body.productIds
                : JSON.parse(req.body.productIds),
            review: req.body.review,
            media_ids: req.body.mediaIds
                ? Array.isArray(req.body.mediaIds)
                    ? req.body.mediaIds
                    : JSON.parse(req.body.mediaIds)
                : null,
            customer_id: req.body.customerId || null,
            customer_name: req.body.customerName || null,
            rating: req.body.rating,
            is_approved: req.body.isApproved
        };


        const result = await customerReviewService.update({data, customerReviewId});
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

exports.delete = async ( req, res, next ) => {
    try {
        const customerReviewId = req.body.id;
        const result = await customerReviewService.delete(customerReviewId);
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

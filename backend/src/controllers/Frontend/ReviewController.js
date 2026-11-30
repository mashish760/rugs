const { response } = require("../../config/helpers");
const ReviewService = require("../../services/Frontend/reviewService");


exports.create = async (req, res, next) => {
    try {
        req.body.user_id = req.id;
        const files = req.files || [];

        const review = await ReviewService.create(req.body, files);
        if (review.status) {
            return response(
                res,
                req,
                review?.statusCode,
                true,
                review?.message,
                review?.data
            );
        } else {
            return response(res, req, review?.statusCode, false, review?.message, review?.data);
        }
    } catch (err) {
        next(err);
    }
}


exports.getReview = async (req, res, next) => {
    try {
        req.body.user_id=req.id
        const productId = req.body.product_id;

        const review = await ReviewService.getReviewsByProductId(productId);
        if (review.status) {
            return response(
                res,
                req,
                review?.statusCode,
                true,
                review?.message,
                review?.data
            );
        } else {
            return response(res, req, review?.statusCode, false, review?.message, review?.data);
        }
    } catch (err) {
         
        next(err);
    }
}
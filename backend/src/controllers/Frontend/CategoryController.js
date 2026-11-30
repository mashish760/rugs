
const categoryService = require("../../services/Frontend/categoryService.js");
const { response } = require("../../config/helpers");


exports.list = async (req, res, next) => {
    try {
        const category = await categoryService.list(req.query, req.body);
        if (category.status) {
            return response(
                res,
                req,
                category?.statusCode,
                true,
                category?.message,
                category?.data
            );
        } else {
            return response(res, req, category?.statusCode, false, category?.message, category?.data);
        }
    } catch (err) {
        next(err);
    }
}

exports.subcategory = async (req, res, next) => {
    try {
        const category = await categoryService.subcategory(req.params);
        if (category.status) {
            return response(
                res,
                req,
                category?.statusCode,
                true,
                category?.message,
                category?.data
            );
        } else {
            return response(res, req, category?.statusCode, false, category?.message, category?.data);
        }
    } catch (err) {
        next(err);
    }
}



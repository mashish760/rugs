
const categoryService = require("../../services/Admin/categoryService");
const { response } = require("../../config/helpers");


exports.list = async (req, res, next) => {
    try {
        
        const category = await categoryService.list(req.query);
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

exports.categoryProductCounts = async (req, res, next) => {
    try {
        const category = await categoryService.getCategoryProductCounts();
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

exports.store = async (req, res, next) => {
    try {
        const category = await categoryService.store(req.body);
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
exports.update = async (req, res, next) => {
    try {
        const category = await categoryService.update(req.body, req.params);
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
exports.destroy = async (req, res, next) => {
    try {
        const category = await categoryService.destroy(req.params);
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
exports.statusUpdate = async (req, res, next) => {
    try {
        const category = await categoryService.updateStatus(req.body);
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
            return response(res, req, admin?.statusCode, false, category?.message, category?.data);
        }
    } catch (err) {
        next(err);
    }
}

exports.view = async (req, res, next) => {
    try {
        const category = await categoryService.view(req.params);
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

exports.Maincategory = async (req, res, next) => {
    try {
        const category = await categoryService.mainCategorylist(req.query);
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

exports.sequencing = async (req, res, next) => {
    try {
        const { categoryIds } = req.body;
        const result = await categoryService.sequencing(categoryIds);
        if (result.status) {
            return response(
                res,
                req,
                result?.statusCode,
                true,
                result?.message,
                result?.data
            );
        } else {
            return response(res, req, result?.statusCode, false, result?.message, result?.data);
        }
    } catch (err) {
        next(err);
    }
};

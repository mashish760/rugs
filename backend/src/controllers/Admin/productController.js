
const ProductService = require("../../services/Admin/productService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const product = await ProductService.list(req.query);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.createBulk = async (req, res, next) => {
    try {
        const product = await ProductService.createBulk(req.body);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else { 
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.store = async (req, res, next) => {
    try {
        const product = await ProductService.store(req.body);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const product = await ProductService.update(req.body, req.params);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.view = async (req, res, next) => {
    try {
        console.warn("=======================================>");
        
        const product = await ProductService.view(req.params);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.statusUpdate = async (req, res, next) => {
    try {
        const product = await ProductService.updateStatus(req.body);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.setProductPriority = async (req, res, next) => {
    try {
        const product = await ProductService.setProductPriority(req.body);
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.productPerformanceReport = async (req, res, next) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const fromDate = req.query.fromDate ? new Date(req.query.fromDate) : null;
        const toDate =  req.query.toDate ? new Date(req.query.toDate) : null;

        const product = await ProductService.productPerformanceReport({ page, pageSize, fromDate, toDate });
        if (product.status) {
            return response(
                res,
                req,
                product?.statusCode,
                true,
                product?.message,
                product?.data
            );
        } else {
            return response(res, req, product?.statusCode, false, product?.message, product?.data);
        }
    } catch (err) {
        next(err);
    }
};

// exports.list = async (req, res, next) => {
//     try {
//         const product = await ProductService.getProductsWithVariants();
//         if (product.status) {
//             return response(
//                 res,
//                 req,
//                 product?.statusCode,
//                 true,
//                 product?.message,
//                 product?.data
//             );
//         } else {
//             return response(res, req, product?.statusCode, false, product?.message, product?.data);
//         }
//     } catch (err) {
//         next(err);
//     }
// }

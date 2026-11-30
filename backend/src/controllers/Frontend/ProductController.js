const productService = require("../../services/Frontend/productService.js");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const userId = req.id;
        const product = await productService.list(req.query, userId);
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
        const userId = req.id || null;
        const product = await productService.view(req.params, req.query, req.headers, userId);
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

exports.addWishlist = async (req, res, next) => {
    try {
        const wishlist = await productService.addWishlist(req.body);
        if (wishlist.status) {
            return response(
                res,
                req,
                wishlist?.statusCode,
                true,
                wishlist?.message,
                wishlist?.data
            );
        } else {
            return response(res, req, wishlist?.statusCode, false, wishlist?.message, wishlist?.data);
        }
    } catch (err) {
         
        next(err);
    }
};

exports.removeWishlist = async (req, res, next) => {
    try {
        const wishlist = await productService.RemoveWishlist(req.body);
        if (wishlist.status) {
            return response(
                res,
                req,
                wishlist?.statusCode,
                true,
                wishlist?.message,
                wishlist?.data
            );
        } else {
            return response(res, req, wishlist?.statusCode, false, wishlist?.message, wishlist?.data);
        }
    } catch (err) {
         
        next(err);
    }
};

exports.clearWishlist = async (req, res, next) => {
    try {
        const wishlist = await productService.clearWishlist(req.query);
        if (wishlist.status) {
            return response(
                res,
                req,
                wishlist?.statusCode,
                true,
                wishlist?.message,
                wishlist?.data
            );
        } else {
            return response(res, req, wishlist?.statusCode, false, wishlist?.message, wishlist?.data);
        }
    } catch (err) {
         
        next(err);
    }
};

exports.getWishlist = async (req, res, next) => {
    try {
        const userId = req.id;
        const result = await productService.getWishlist(req.query, req.headers, userId);

        return response(
            res,
            req,
            result.statusCode,
            result.status,
            result.message,
            result.data
        );
    } catch (err) {
        next(err);
    }
};

exports.checkCartQuandity = async (req, res, next) => {
    try {
        const user_id = req.id || null;
        const result = await productService.checkCart(req.body, user_id);

        return response(
            res,
            req,
            result.statusCode,
            result.status,
            result.message,
            result.data
        );
    } catch (err) {
        next(err);
    }
};

exports.hostlist = async (req, res, next) => {
    try {
        const product = await productService.hostlist(req.query);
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

exports.hostlistProduct = async (req, res, next) => {
    try {
        const product = await productService.hostlistProduct(req.query);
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

exports.recentView = async (req, res, next) => {
    try {
        const product = await productService.recentView(req.query);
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

exports.filterAttribute = async (req, res, next) => {
    try {
        const product = await productService.filterAttribute(req.query);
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

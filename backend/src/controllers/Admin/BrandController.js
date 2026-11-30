
const BrandService = require("../../services/Admin/brandService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const brand = await BrandService.list(req.query);
        if (brand.status) {
            return response(
                res,
                req,
                brand?.statusCode,
                true,
                brand?.message,
                brand?.data
            );
        } else {
            return response(res, req, brand?.statusCode, false, brand?.message, brand?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.store = async (req, res, next) => {
    try {
        const brand = await BrandService.store(req.body);
        if (brand.status) {
            return response(
                res,
                req,
                brand?.statusCode,
                true,
                brand?.message,
                brand?.data
            );
        } else {
            return response(res, req, brand?.statusCode, false, brand?.message, brand?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const brand = await BrandService.update(req.body, req.params);
        if (brand.status) {
            return response(
                res,
                req,
                brand?.statusCode,
                true,
                brand?.message,
                brand?.data
            );
        } else {
            return response(res, req, brand?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.statusUpdate = async (req, res, next) => {
    try {
        const brand = await BrandService.updateStatus(req.body);
        if (brand.status) {
            return response(
                res,
                req,
                brand?.statusCode,
                true,
                brand?.message,
                brand?.data
            );
        } else {
            return response(res, req, brand?.statusCode, false, brand?.message, brand?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.sequencing = async (req, res, next) => {
    try {
        const { brandIds } = req.body;
        const brand = await BrandService.sequencing(brandIds);
        if (brand.status) {
            return response(
                res,
                req,
                brand?.statusCode,
                true,
                brand?.message,
                brand?.data
            );
        } else {
            return response(res, req, brand?.statusCode, false, brand?.message, brand?.data);
        }
    } catch (err) {
        next(err);
    }
};

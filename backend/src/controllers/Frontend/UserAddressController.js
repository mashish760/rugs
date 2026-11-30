const UserAddressService = require("../../services/Frontend/userAddressService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        req.query.user_id = req.id;
        const address = await UserAddressService.list(req.query);
        if (address.status) {
            return response(
                res,
                req,
                address?.statusCode,
                true,
                address?.message,
                address?.data
            );
        } else {
            return response(res, req, address?.statusCode, false, address?.message, address?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.store = async (req, res, next) => {

    try {
        req.body.user_id=req.id
        const address = await UserAddressService.store(req.body);
        if (address.status) {
            return response(
                res,
                req,
                address?.statusCode,
                true,
                address?.message,
                address?.data
            );
        } else {
            return response(res, req, address?.statusCode, false, address?.message, address?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        req.body.user_id=req.id
        const address = await UserAddressService.update(req.body, req.params);
        if (address.status) {
            return response(
                res,
                req,
                address?.statusCode,
                true,
                address?.message,
                address?.data
            );
        } else {
            return response(res, req, address?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.destroy = async (req, res, next) => {
    try {
        const category = await UserAddressService.destroy(req.params);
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
};

exports.statusUpdate = async (req, res, next) => {
    try {
        req.body.user_id=req.id
        const address = await UserAddressService.updateStatus(req.body,req.params);
        if (address.status) {
            return response(
                res,
                req,
                address?.statusCode,
                true,
                address?.message,
                address?.data
            );
        } else {
            return response(res, req, address?.statusCode, false, address?.message, address?.data);
        }
    } catch (err) {
        next(err);
    }
};


const UserAddressService = require("../../services/Admin/userAddressService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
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
}
exports.store = async (req, res, next) => {
    try {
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
}
exports.update = async (req, res, next) => {
    try {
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
            return response(res, req, address?.statusCode, false, address?.message, address?.data);
        }
    } catch (err) {
        console.log(err,"&&&&&&&&&&&&&&&&&&&&77");
        next(err);
    }
}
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
}
exports.statusUpdate = async (req, res, next) => {
    try {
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
}



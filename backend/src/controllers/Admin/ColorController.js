
const ColorService = require("../../services/Admin/colorService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const color = await ColorService.list(req.query);
        if (color.status) {
            return response(
                res,
                req,
                color?.statusCode,
                true,
                color?.message,
                color?.data
            );
        } else {
            return response(res, req, color?.statusCode, false, color?.message, color?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.store = async (req, res, next) => {
    try {
        const color = await ColorService.store(req.body);
        if (color.status) {
            return response(
                res,
                req,
                color?.statusCode,
                true,
                color?.message,
                color?.data
            );
        } else {
            return response(res, req, color?.statusCode, false, color?.message, color?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.update = async (req, res, next) => {
    try {
        const color = await ColorService.update(req.body, req.params);
        if (color.status) {
            return response(
                res,
                req,
                color?.statusCode,
                true,
                color?.message,
                color?.data
            );
        } else {
            return response(res, req, color?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.statusUpdate = async (req, res, next) => {
    try {
        const color = await ColorService.updateStatus(req.body);
        if (color.status) {
            return response(
                res,
                req,
                color?.statusCode,
                true,
                color?.message,
                color?.data
            );
        } else {
            return response(res, req, color?.statusCode, false, color?.message, color?.data);
        }
    } catch (err) {
        next(err);
    }
}



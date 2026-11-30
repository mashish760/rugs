
const AttributeService = require("../../services/Admin/attributeService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const attribute = await AttributeService.list(req.query);
        if (attribute.status) {
            return response(
                res,
                req,
                attribute?.statusCode,
                true,
                attribute?.message,
                attribute?.data
            );
        } else {
            return response(res, req, attribute?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.store = async (req, res, next) => {
    try {
        const attribute = await AttributeService.store(req.body);
        if (attribute.status) {
            return response(
                res,
                req,
                attribute?.statusCode,
                true,
                attribute?.message,
                attribute?.data
            );
        } else {
            return response(res, req, attribute?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.update = async (req, res, next) => {
    try {
        const attribute = await AttributeService.update(req.body, req.params);
        if (attribute.status) {
            return response(
                res,
                req,
                attribute?.statusCode,
                true,
                attribute?.message,
                attribute?.data
            );
        } else {
            return response(res, req, attribute?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
}



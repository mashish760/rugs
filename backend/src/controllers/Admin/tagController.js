
const TagService = require("../../services/Admin/tagService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const tag = await TagService.list(req.query);
        if (tag.status) {
            return response(
                res,
                req,
                tag?.statusCode,
                true,
                tag?.message,
                tag?.data
            );
        } else {
            return response(res, req, tag?.statusCode, false, tag?.message, tag?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.store = async (req, res, next) => {
    try {
        const tag = await TagService.store(req.body);
        if (tag.status) {
            return response(
                res,
                req,
                tag?.statusCode,
                true,
                tag?.message,
                tag?.data
            );
        } else {
            return response(res, req, tag?.statusCode, false, tag?.message, tag?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.update = async (req, res, next) => {
    try {
        const tag = await TagService.update(req.body, req.params);
        if (tag.status) {
            return response(
                res,
                req,
                tag?.statusCode,
                true,
                tag?.message,
                tag?.data
            );
        } else {
            return response(res, req, tag?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.statusUpdate = async (req, res, next) => {
    try {
        const tag = await TagService.updateStatus(req.body);
        if (tag.status) {
            return response(
                res,
                req,
                tag?.statusCode,
                true,
                tag?.message,
                tag?.data
            );
        } else {
            return response(res, req, tag?.statusCode, false, tag?.message, tag?.data);
        }
    } catch (err) {
        next(err);
    }
}



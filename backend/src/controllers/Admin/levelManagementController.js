
const LevelManagementService = require("../../services/Admin/levelManagementService");
const { response } = require("../../config/helpers");

exports.list = async (req, res, next) => {
    try {
        const level = await LevelManagementService.list(req.query);
        if (level.status) {
            return response(
                res,
                req,
                level?.statusCode,
                true,
                level?.message,
                level?.data
            );
        } else {
            return response(res, req, level?.statusCode, false, level?.message, level?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.store = async (req, res, next) => {
    try {
        const level = await LevelManagementService.store(req.body);
        if (level.status) {
            return response(
                res,
                req,
                level?.statusCode,
                true,
                level?.message,
                level?.data
            );
        } else {
            return response(res, req, level?.statusCode, false, level?.message, level?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.update = async (req, res, next) => {
    try {
        const level = await LevelManagementService.update(req.body, req.params);
        if (level.status) {
            return response(
                res,
                req,
                level?.statusCode,
                true,
                level?.message,
                level?.data
            );
        } else {
            return response(res, req, level?.statusCode, false, level?.message, level?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.statusUpdate = async (req, res, next) => {
    try {
        const level = await LevelManagementService.updateStatus(req.body);
        if (level.status) {
            return response(
                res,
                req,
                level?.statusCode,
                true,
                level?.message,
                level?.data
            );
        } else {
            return response(res, req, level?.statusCode, false, level?.message, level?.data);
        }
    } catch (err) {
        next(err);
    }
}



const UserService = require("../../services/Admin/userService");
const { response } = require("../../config/helpers");
const User = require("../../models/userModel");

exports.list = async (req, res, next) => {
    try {
        const user = await UserService.list(req.query);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.view = async (req, res, next) => {
    try {
        const userId = req.params.userId;
        const user = await UserService.view(userId);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.store = async (req, res, next) => {
    try {
        const user = await UserService.store(req.body);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.update = async (req, res, next) => {
    try {
        const user = await UserService.update(req.body, req.params);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, attribute?.message, attribute?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.statusUpdate = async (req, res, next) => {
    try {
        const user = await UserService.updateStatus(req.body);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.addressAndBalance = async (req, res, next) => {
    try {
        const userId = req.params.userId;

        const user = await UserService.addressAndBalance(userId);
        if (user.status) {
            return response(
                res,
                req,
                user?.statusCode,
                true,
                user?.message,
                user?.data
            );
        } else {
            return response(res, req, user?.statusCode, false, user?.message, user?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.customerReport = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const search = req.query.search || null;
        const status = req.query.status || null;
        const fromDate = req.query.fromDate ? new Date(req.query.fromDate) : null;
        const toDate =  req.query.toDate ? new Date(req.query.toDate) : null;

        const result = await UserService.customerReport({ page, pageSize, search, status, fromDate, toDate });
        return response(
            res,
            req,
            result?.statusCode,
            result?.status,
            result?.message,
            result?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};


const { response } = require("../../config/helpers");
const HotList = require("../../models/hotList");
const hotListService = require("../../services/Admin/hotListService");

exports.store = async ( req, res, next ) => {
    try {
        const name = req.body.name;
        const result = await hotListService.store(name);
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

exports.update = async ( req, res, next ) => {
    try {
        const result = await hotListService.update(req.body);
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

exports.list = async ( req, res, next ) => {
    try {
        const result = await hotListService.list();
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

exports.delete = async ( req, res, next ) => {
    try {
        const id = req.body.id;
        const result = await hotListService.delete({ id });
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
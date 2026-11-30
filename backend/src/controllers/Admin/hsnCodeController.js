const { response } = require("../../config/helpers");
const hsnCodeService = require("../../services/Admin/hsnCodeService");

exports.store = async ( req, res, next ) => {
    try {
        const code = req.body.code;
        const result = await hsnCodeService.store(code);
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
        const result = await hsnCodeService.update(req.body);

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
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const search = req.query.search || null;
        const id = req.query.id || null;

        const result = await hsnCodeService.list({ page, pageSize, search, id });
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
        const result = await hsnCodeService.delete({ id });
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

exports.toggleStatus = async ( req, res, next ) => {
    try {
        const id = req.body.id;
        const result = await hsnCodeService.toggleStatus({ id });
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
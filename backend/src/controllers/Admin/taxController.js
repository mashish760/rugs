const { response } = require("../../config/helpers");
const taxService = require("../../services/Admin/taxService");

exports.storeOrUpdateGlobalTax = async ( req, res, next ) => {
    try {
        const data = {
            cgst_rate: req.body.cgstRate,
            sgst_rate: req.body.sgstRate,
            igst_rate: req.body.igstRate,
            name: req.body.name,
            description: req.body.description || null
        };

        const result = await taxService.storeOrUpdateGlobalTax(data);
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

exports.viewGlobalTax = async ( req, res, next ) => {
    try {
        const result = await taxService.viewGlobalTax();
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

// HSN Tax
exports.storeOrUpdateHsnTax = async ( req, res, next ) => {
    try {
        const data = {
            hsn_code_id: req.body.hsnCodeId,
            cgst_rate: req.body.cgstRate,
            sgst_rate: req.body.sgstRate,
            igst_rate: req.body.igstRate
        };

        const result = await taxService.storeOrUpdateHsnTax(data);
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

exports.viewHsnTax = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page) || 1;
        const pageSize = parseFloat(req.query.pageSize) || 10;

        const result = await taxService.viewHsnTax({ page, pageSize });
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
        const hsnTaxId = req.body.id;
        const result = await taxService.toggleStatus(hsnTaxId);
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
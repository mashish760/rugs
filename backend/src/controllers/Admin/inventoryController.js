const { response } = require("../../config/helpers");
const inventoryService = require("../../services/Admin/inventoryService");

exports.productList = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const id = req.query.id || null;
        const search = req.query.search || null;
        // const type = req.query.type || "products";

        const result = await inventoryService.productList({ page, pageSize, id,search });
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

exports.variantList = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const id = req.query.id || null;
        const productId = req.params.id || null;
        // const type = req.query.type || "products";

        const result = await inventoryService.variantList({ page, pageSize, id,productId });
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

exports.store = async ( req, res, next ) => {
    try {
        const data = {
            productId: req.body.productId,
            variantId: req.body.variantId || null,
            type: req.body.type,
            quantity: req.body.quantity,
            remarks: req.body.remarks || null
        };

        const result = await inventoryService.create({ data });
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


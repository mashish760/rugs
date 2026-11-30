const { response } = require("../../config/helpers");
const warehouseService = require("../../services/Admin/warehouseService");

exports.store = async ( req, res, next ) => {
    try {
        const data = {
            name: req.body.name,
            city: req.body.cityId,
            state: req.body.stateId,
            pin: req.body.pin,
            phone: req.body.phone,
            country: req.body.countryId,
            address: req.body.address,
            email: req.body.email
        };
        // console.log("data:", data)

        const result = await warehouseService.store(data);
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
        const id = req.query.id || null;

        const result = await warehouseService.list({ page, pageSize, id });
        console.log(result)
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
        const data = {
            name: req.body.name,
            city: req.body.cityId,
            state: req.body.stateId,
            country: req.body.countryId,
            pin: req.body.pin,
            phone: req.body.phone,
            address: req.body.address,
             email: req.body.email
        };
        const warehouseId = req.body.id;

        const result = await warehouseService.update({ data, warehouseId });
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
        const warehouseId = req.body.id;
        const result = await warehouseService.delete(warehouseId);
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

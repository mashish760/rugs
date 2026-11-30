
const returnService = require("../../services/Admin/returnService");
const { response } = require("../../config/helpers");

exports.confirm = async (req, res, next) => {
    try {
        const returnId = req.body.id;

        const orderReturn = await returnService.confirmReturn(returnId);
        if (orderReturn.status) {
            return response(
                res,
                req,
                orderReturn?.statusCode,
                true,
                orderReturn?.message,
                orderReturn?.data
            );
        } else {
            return response(res, req, orderReturn?.statusCode, false, orderReturn?.message, orderReturn?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.reject = async (req, res, next) => {
    try {
        const returnId = req.body.id;
        const rejectionReason = req.body.rejectionReason;

        const orderReturn = await returnService.rejectReturn(returnId, rejectionReason);
        if (orderReturn.status) {
            return response(
                res,
                req,
                orderReturn?.statusCode,
                true,
                orderReturn?.message,
                orderReturn?.data
            );
        } else {
            return response(res, req, orderReturn?.statusCode, false, orderReturn?.message, orderReturn?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.store = async (req, res, next) => {
    try {
        const data = {
            orderId: req.body.orderId,
            reason: req.body.reason,
            remark: req.body.remark,
            refundType: req.body.refundType
        };

        const orderReturn = await returnService.createReturn(data);
        if (orderReturn.status) {
            return response(
                res,
                req,
                orderReturn?.statusCode,
                true,
                orderReturn?.message,
                orderReturn?.data
            );
        } else {
            return response(res, req, orderReturn?.statusCode, false, orderReturn?.message, orderReturn?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.list = async ( req, res, next ) => {
    try {
        const page = parseFloat(req.query.page || 1);
        const pageSize = parseFloat(req.query.limit || 10);
        const search = req.query.search || null;
        const id = req.query.id || null;
        const requestStatusFilter = req.query.requestStatusFilter;
        const shipmentStatusFilter = req.query.shipmentStatusFilter;
        const fromDate=req.query.fromDate; 
        const toDate =req.query.toDate;
        const returnStatus =req.query.returnStatus|| undefined;
        const result = await returnService.list({ page, pageSize, search, id, requestStatusFilter, shipmentStatusFilter,fromDate, toDate,returnStatus  });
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


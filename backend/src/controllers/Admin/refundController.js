const { response } = require("../../config/helpers");
const refundService = require("../../services/Admin/refundService");

exports.store = async ( req, res, next ) => {
    try {
        const data = {
            orderId: req.body.orderId,
            modeOfRefund: req.body.modeOfRefund || "Wallet",
            reason: req.body.reason,
            otherReason: req.body.otherReason || null,
            remarks: req.body.remarks || null,
        };

        const result = await refundService.store(data);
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
        const statusFilter = req.query.statusFilter;
        const fromDate=req.query.fromDate; 
        const toDate =req.query.toDate; 
        const returnStatus =req.query.returnStatus|| undefined;
        const result = await refundService.list({ page, pageSize, search, statusFilter,fromDate, toDate ,returnStatus});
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

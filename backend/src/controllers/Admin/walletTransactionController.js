const { response } = require("../../config/helpers");
const walletTransactionService = require("../../services/Admin/walletTransactionService");

exports.store = async ( req, res, next ) => {
    try {
        const data = {
            user_id: req.body.userId,
            type: req.body.type,
            order_id: req.body.orderId || null,
            ref_num: req.body.refNum || null,
            // status: req.body.type == "Withdrawal"
                // ? "Pending"
            //     : "Completed"
            status: "Completed",
            amount: parseFloat(req.body.amount),
            date: new Date(req.body.date),
            remarks: req.body.remarks || null,
            created_by: "Admin"
        };

        const result = await walletTransactionService.store(data);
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
            user_id: req.body.userId,
            type: req.body.type,
            order_id: req.body.order_id || null,
            ref_num: req.body.refNum || null,
            // status: req.body.type == "Withdrawal"
                // ? "Pending"
            //     : "Completed"
            // status: "Completed",
            amount: parseFloat(req.body.amount),
            date: new Date(req.body.date),
            remarks: req.body.remarks || null,
            created_by: "Admin"
        };
        const walletTransactionId = req.body.id;

        const result = await walletTransactionService.update({ data, walletTransactionId });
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
        const userId = req.query.user_id;
        const search = req.query.search;
        const result = await walletTransactionService.list({ userId,search });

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

exports.transactions = async ( req, res, next ) => {
    try {
        const userId = req.params.userId;

        const result = await walletTransactionService.transactions({ userId });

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
        const result = await walletTransactionService.delete({ id });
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
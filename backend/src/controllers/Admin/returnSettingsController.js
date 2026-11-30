const { response } = require("../../config/helpers");
const returnSettingService = require("../../services/Admin/returnSettingsService");

exports.storeOrupdate = async ( req, res, next ) => {
    try {
        const data = {
            return_window: req.body.return_window,
            max_days_for_refund: req.body.max_days_for_refund,
            upload_image_required: req.body.upload_image_required,
            return_pickup_enabled: req.body.return_pickup_enabled,
            allow_return_for_cod: req.body.allow_return_for_cod,
            refund_to_wallet: req.body.refund_to_wallet,
            refund_to_original_source: req.body.refund_to_original_source,
            refund_to: Array.isArray(req.body.refund_to)
                ? req.body.refund_to
                : (() => {
                    try { return JSON.parse(req.body.refund_to) }
                    catch { return undefined }
                })()
        };

        const result = await returnSettingService.storeOrUpdate({ data });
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

exports.view = async ( req, res, next ) => {
    try {
        const result = await returnSettingService.view();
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

exports.allowedRefundSources = async ( req, res, next ) => {
    try {
        const sources = await returnSettingService.allowedRefundSources();
        return response(
            res,
            req,
            sources?.statusCode,
            sources?.status,
            sources?.message,
            sources?.data
        );
    } catch (err) {
        console.log(err);
        next(err);
    }
};
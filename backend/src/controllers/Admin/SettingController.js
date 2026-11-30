const settingService = require("../../services/Admin/settingService.js");
const { response } = require("../../config/helpers");
const helpers = require("../../config/helpers.js");
exports.razorpayKey = async (req, res, next) => {
    try {
        const order = await settingService.razorpayKey(req.query);
        if (order.status) {
            return response(
                res,
                req,
                order?.statusCode,
                true,
                order?.message,
                order?.data
            );
        } else {
            return response(res, req, order?.statusCode, false, order?.message, order?.data);
        }
    } catch (err) {
        next(err);
    }
};




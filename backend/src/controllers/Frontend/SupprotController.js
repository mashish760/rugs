
const supportService = require("../../services/Frontend/supportService.js");
const { response } = require("../../config/helpers");


exports.store = async (req, res, next) => {
    try {
        const cart = await supportService.store(req.body);
        if (cart.status) {
            return response(
                res,
                req,
                cart?.statusCode,
                true,
                cart?.message,
                cart?.data
            );
        } else {
            return response(res, req, cart?.statusCode, false, cart?.message, cart?.data);
        }
    } catch (err) {
         
        next(err);
    }
}

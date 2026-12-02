const cartService = require("../../services/Frontend/cartService.js");
const { response } = require("../../config/helpers");

exports.addtoCart = async (req, res, next) => {
    try {
        const user_id = req.id || null;

        const cart = await cartService.addtoCart(req.body, user_id);
        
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
};

exports.viewCart = async (req, res, next) => {
    try {
        const user_id = req.id || null;
        
        const cart = await cartService.viewCart(req.query, user_id, req.header );
        if (cart.status) {
            return response(
                res,
                req,
                cart?.statusCode,
                true,
                cart?.message,
                cart?.result
            );
        } else {
            return response(res, req, cart?.statusCode, false, cart?.message, cart?.result);
        }
    } catch (err) {
        next(err);
    }
};

exports.AllAddtoCart = async (req, res, next) => {
    try {
        const cart = await cartService.allItemsAddtoCart(req.query);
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
};

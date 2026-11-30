
const contactUS = require("../../services/Frontend/contactService");
const { response } = require("../../config/helpers");


exports.store = async (req, res, next) => {
    try {
        const contact = await contactUS.store(req.body);
        if (contact.status) {
            return response(
                res,
                req,
                contact?.statusCode,
                true,
                contact?.message,
                contact?.data
            );
        } else {
            return response(res, req, contact?.statusCode, false, contact?.message, contact?.data);
        }
    } catch (err) {
        next(err);
    }
}

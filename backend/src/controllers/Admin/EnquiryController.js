const enqiryService = require("../../services/Admin/enquiryService.js");
const { response } = require("../../config/helpers.js");

exports.list = async (req, res, next) => {
    try {
        const userId = req.query.user_id || null;
        const status = req.query.status || null;
        const enquiryId = req.query.enquiry_id || null;

        const { page = 1, page_size: pageSize = 10 } = req.query;

        const enquiry = await enqiryService.list({ userId, status, enquiryId, page, pageSize });
        if (enquiry.status) {
            return response(
                res,
                req,
                enquiry?.statusCode,
                true,
                enquiry?.message,
                enquiry?.data
            );
        } else {
            return response(res, req, enquiry?.statusCode, false, enquiry?.message, enquiry?.data);
        }
    } catch (err) {
        next(err);
    }
};

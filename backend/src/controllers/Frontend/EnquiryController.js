const enqiryService = require("../../services/Frontend/enquiryService.js");
const { response } = require("../../config/helpers.js");


exports.createEnquiry = async (req, res, next) => {
    try {
        req.body.user_id = req.id;
        req.body.user_role = req.user.role;
        
        const enquiry = await enqiryService.CreateEnquiry(req.body);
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

exports.list = async (req, res, next) => {
    try {
        const userId = req.id;
        const status = req.query.status || null;
        const enquiryId = req.query.enquiry_id || null;

        let { page = 1, page_size: pageSize = 10 } = req.query;
        page = parseInt(page);
        pageSize = parseInt(pageSize);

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

const { response } = require("../../config/helpers");
const seoMetaService = require("../../services/Admin/seoMetaService");

exports.storeOrupdate = async ( req, res, next ) => {
    try {
        const { title, description, tags } = req.body;

        const result = await seoMetaService.storeOrUpdate({ title, description, tags });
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
        const result = await seoMetaService.view();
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

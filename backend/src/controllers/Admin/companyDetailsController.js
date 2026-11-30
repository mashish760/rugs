const { response } = require("../../config/helpers");
const companyDetails = require("../../services/Admin/companyDetailsService");

exports.storeOrupdate = async ( req, res, next ) => {
    try {
        const data = {
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            address: req.body.address,
            pin: req.body.pin,
            pan: req.body.pan,
            gstin: req.body.gstin,
            cityId: req.body.cityId,
            stateId: req.body.stateId
        };

        const result = await companyDetails.storeOrUpdate({ data });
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
        const result = await companyDetails.view();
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

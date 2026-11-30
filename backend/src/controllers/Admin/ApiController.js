
const ApiService = require("../../services/Admin/ApiService");
const { response } = require("../../config/helpers");

exports.countrylist = async (req, res, next) => {
    try {
        const countries = await ApiService.country(req.query);
        if (countries.status) {
            return response(
                res,
                req,
                countries?.statusCode,
                true,
                countries?.message,
                countries?.data
            );
        } else {
            return response(res, req, countries?.statusCode, false, countries?.message, countries?.data);
        }
    } catch (err) {
        next(err);
    }
};

exports.stateList = async (req, res, next) => {
    try {
        const stateData = await ApiService.state(req.params);
        if (stateData.status) {
            return response(
                res,
                req,
                stateData?.statusCode,
                true,
                stateData?.message,
                stateData?.data
            );
        } else {
            return response(res, req, stateData?.statusCode, false, stateData?.message, stateData?.data);
        }
    } catch (err) {
        next(err);
    }
}

exports.cityList = async (req, res, next) => {
    try {
        const cityData = await ApiService.city(req.params);
        if (cityData.status) {
            return response(
                res,
                req,
                cityData?.statusCode,
                true,
                cityData?.message,
                cityData?.data
            );
        } else {
            return response(res, req, cityData?.statusCode, false, cityData?.message, cityData?.data);
        }
    } catch (err) {
        next(err);
    }
}
exports.subscriptionList = async (req, res, next) => {
    try {
        const subscription = await ApiService.subscriptionList(req.query);
        if (subscription.status) {
            return response(
                res,
                req,
                subscription?.statusCode,
                true,
                subscription?.message,
                subscription?.data
            );
        } else {
            return response(res, req, subscription?.statusCode, false, subscription?.message, subscription?.data);
        }
    } catch (err) {
        next(err);
    }
}





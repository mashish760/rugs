const { fn, col, Op } = require("sequelize");
const CompanyDetail = require("../../models/companyDetailsModel.js");
const City = require("../../models/cityModel.js");
const State = require("../../models/stateModel.js");
const ReturnSetting = require("../../models/returnSettingModel.js");

exports.storeOrUpdate = async ({ data }) => {
    try {
        if (data?.refund_to?.length) {
            if (data.refund_to.includes("Wallet")) data.refund_to_wallet = true;
            else data.refund_to_wallet = false;

            if (data.refund_to.includes("Original Source")) data.refund_to_original_source = true;
            else data.refund_to_original_source = false;
        }

        const returnSettings = await ReturnSetting.findOne();

        if (returnSettings) {
            // Update the single existing row
            const updatedSettings = await returnSettings.update( data );
            return {
                status: true,
                statusCode: 200,
                message: "Return Settings saved successfully.",
                data: { settings: updatedSettings }
            };
        }

        // Create new row
        const newSettings = await ReturnSetting.create( data );

        return {
            status: true,
            statusCode: 200,
            message: "Return Settings saved successfully.",
            data: { settings: newSettings }
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while saving data!",
            data: {}
        };
    }
};

exports.view = async () => {
    try {
        const returnSettings = await ReturnSetting.findOne({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: returnSettings
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!.",
            data: [],
        };
    }
};

exports.allowedRefundSources = async () => {
    try {
        const returnSettings = await ReturnSetting.findOne({
            attributes: ["refund_to_wallet", "refund_to_original_source"],
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: returnSettings
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!.",
            data: [],
        };
    }
};



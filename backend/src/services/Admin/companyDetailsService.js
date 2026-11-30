const { fn, col, Op } = require("sequelize");
const CompanyDetail = require("../../models/companyDetailsModel.js");
const City = require("../../models/cityModel.js");
const State = require("../../models/stateModel.js");

exports.storeOrUpdate = async ({ data }) => {
    try {
        const companyDetails = await CompanyDetail.findOne();

        const city = await City.findByPk( data.cityId, { attributes: ["name"], raw: true } );
        const state = await State.findByPk( data.stateId, { attributes: ["name"], raw: true } );

        if (!city) return {
            status: false,
            statusCode: 400,
            message: "Invalid City!",
            data: {}
        };

        if (!state) return {
            status: false,
            statusCode: 400,
            message: "Invalid State!",
            data: {}
        };

        data.state = state.name;
        data.city = city.name;

        delete data.stateId;
        delete data.cityId;

        if (companyDetails) {
            // Update the single existing row
            const updatedDetails = await companyDetails.update( data );
            return {
                status: true,
                statusCode: 200,
                message: "Company Settings saved successfully.",
                data: { details: updatedDetails }
            };
        }

        // Create new row
        const newDetails = await CompanyDetail.create( data );

        return {
            status: true,
            statusCode: 200,
            message: "Company Settings saved successfully.",
            data: { details: newDetails }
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
        const companyDetails = await CompanyDetail.findOne({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: companyDetails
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


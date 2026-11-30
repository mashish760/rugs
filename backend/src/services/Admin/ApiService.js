const Country = require("../../models/countryModel");
const State = require("../../models/stateModel");
const City = require("../../models/cityModel");
const helpers = require("../../config/helpers");
const { Op } = require("sequelize");
const Subscribe = require("../../models/subscribeModel");
const { header } = require("express-validator");

exports.country = async (reqBody) => {
    try {
        const countries = await Country.findAll({
            order: [["name", "ASC"]],
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                country: countries,
            },
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving data.",
            data: {},
        };
    }
};

exports.state = async (reqParam) => {
    try {
        const id = reqParam.id;

        const statedata = await State.findAll({
            where: {
                country_id: id,
            },
            order: [["name", "ASC"]],
        });
        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                state: statedata,
            },
        };
    } catch (error) {
        console.log(error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving data.",
            data: {},
        };
    }
};

exports.city = async (reqParam) => {
    try {
        const id = reqParam.id;

        const cityData = await City.findAll({
            where: {
                state_id: id,
            },
            order: [["name", "ASC"]],
        });
        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                state: cityData,
            },
        };
    } catch (error) {
        console.log(error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving data.",
            data: {},
        };
    }
};

exports.subscriptionList = async (reqParam) => {
    try {
        const page = parseInt(reqParam.page || 1, 10);
        const pageSize = parseInt(reqParam.limit || 10, 10);
        const fromDate = reqParam.fromDate ? new Date(reqParam.fromDate) : null;
        const toDate = reqParam.toDate ? new Date(reqParam.toDate) : null;

        let dateFilter = helpers.dateFilterFun(fromDate, toDate);

        const { rows: subscribes, count } = await Subscribe.findAndCountAll({
            where: {
                ...dateFilter,
            },
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        const countAllData = await Subscribe.count();

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                subscribes,
                totalRecords: count,
                totalPages: Math.ceil(count / pageSize), // Changed 'limit' to 'pageSize'
                currentPage: page,
                headerData: countAllData,
            },
        };
    } catch (error) {
        console.error("Error in subscriptionList:", error); // Better error logging
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while retrieving data.",
            data: {},
        };
    }
};

const { fn, col, Op } = require("sequelize");
const SeoMeta = require("../../models/seoModel.js");

exports.storeOrUpdate = async ({ title, description, tags }) => {
    try {
        const existingMeta = await SeoMeta.findOne();

        if (existingMeta) {
            // Update the single existing row
            const updatedMeta = await existingMeta.update({
                title,
                description,
                tags,
            });
            return {
                status: true,
                statusCode: 200,
                message: "SEO Meta Data saved successfully.",
                data: { updatedMeta }
            };
        }

        // Create new row
        const newMeta = await SeoMeta.create({
            title,
            description,
            tags,
        });

        return {
            status: true,
            statusCode: 200,
            message: "SEO Meta Data saved successfully.",
            data: { newMeta }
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
        // Fetch feature groups
        const seoMetaData = await SeoMeta.findOne({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully.",
            data: seoMetaData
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


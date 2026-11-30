const Color = require("../../models/colorModel");
const Attribute = require("../../models/attributeModel");
const AttributeValueModel = require("../../models/attributeValueModel");

const { Op } = require("sequelize");

exports.list = async (reqBody) => {
    try {
        let color = await Attribute.findOne({
            where: { name: "Color" },
        });

        let color_id;
        if (!color) {
            const newColor = await Attribute.create({
                name: "Color",
            });
            color_id = newColor.id;
        } else {
            color_id = color.id;
        }

        const { search, page = 1, limit = 10 } = reqBody;
        const offset = (page - 1) * limit;

        const whereCondition = {
            attribute_id: color_id, // <-- Add this condition
            ...(search && {
                name: {
                    [Op.like]: `%${search}%`,
                },
            }),
        };

        const { rows: colors, count } = await AttributeValueModel.findAndCountAll({
            where: whereCondition,
            attributes: ["id", "name", "color_code", "status"],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                colors,
                totalRecords: count,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving Color.",
            data: {},
        };
    }
};

exports.store = async (reqBody, req) => {
    try {
        let color = await Attribute.findOne({
            where: { name: "Color" },
        });

        let color_id;
        if (!color) {
            const newColor = await Attribute.create({
                name: "Color",
            });
            color_id = newColor.id;
        } else {
            color_id = color.id;
        }

        const colorValue = await AttributeValueModel.create({
            attribute_id: color_id,
            name: reqBody.name,
            color_code: reqBody.color_code,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Color Created Successfully.",
            data: colorValue,
        };
    } catch (error) {
        console.log(error);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during Color creation.",
            data: {},
        };
    }
};

exports.update = async (reqBody, reqParam) => {
    try {
        const color = await AttributeValueModel.findByPk(reqParam.id);  // Find color by ID
        if (!color) {
            return { status: false, statusCode: 404, message: "Color not found.", data: {} };
        }
        await color.update({
            name: reqBody.name,
            color_code: reqBody.color_code
        });

        return { status: true, statusCode: 200, message: "Color updated successfully.", data: color }; // Return updated color data
    } catch (error) {
        
        return { status: false, statusCode: 500, message: "Something went wrong during Color update.", data: {} };
    }
};
exports.updateStatus = async (reqBody) => {
    try {
        const color = await AttributeValueModel.update(
            {   status: reqBody.status
            },  
            { where: { id: reqBody.id } }
        );
        return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};




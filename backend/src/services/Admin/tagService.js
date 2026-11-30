const Tag = require("../../models/tagModel");

const { Op } = require("sequelize");

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10 } = reqBody;

        const offset = (page - 1) * limit;

        const whereCondition = search
            ? {
                name: {
                    [Op.like]: `%${search}%`,
                },
            }
            : {};

        const { rows: tags, count } = await Tag.findAndCountAll({
            where: whereCondition,
            attributes: ["id", "name"],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]], 
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                tags,
                totalRecords: count,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving Tag.",
            data: {},
        };
    }
};
exports.store = async (reqBody, req) => {
    try {

        const tags = await Tag.create({
            name: reqBody.name
        });
        return { status: true, statusCode: 200, message: "Tag Created Successfully.", data: {} };

    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during Tag creation.", data: {} };
    }
};
exports.update = async (reqBody, reqParam) => {
    try {
        const tags = await Tag.findByPk(reqParam.id); 
        if (!tags) {
            return { status: false, statusCode: 404, message: "Tag not found.", data: {} };
        }
        await tags.update({
            name: reqBody.name
        });

        return { status: true, statusCode: 200, message: "Tag updated successfully.", data: tags }; // Return updated Tag data
    } catch (error) {
        
        return { status: false, statusCode: 500, message: "Something went wrong during Tag update.", data: {} };
    }
};
exports.updateStatus = async (reqBody) => {
    try {
        const Tag = await Tag.update(
            {   status: reqBody.status
            },  
            { where: { id: reqBody.id } }
        );
        return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};




const LevelManagement = require("../../models/levelManagement");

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
        const { rows: levelManagements, count } = await LevelManagement.findAndCountAll({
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
                levelManagements,
                totalRecords: count,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving Level Managements.",
            data: {},
        };
    }
};
exports.store = async (reqBody, req) => {
    try {

        const levelManagements = await LevelManagement.create({
            name: reqBody.name
        });
        return { status: true, statusCode: 200, message: "Level Management Created Successfully.", data: {} };

    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during Level Management creation.", data: {} };
    }
};
exports.update = async (reqBody, reqParam) => {
    try {
        const levelManagements = await LevelManagement.findByPk(reqParam.id);
        if (!levelManagements) {
            return { status: false, statusCode: 404, message: "Level Management not found.", data: {} };
        }
        await levelManagements.update({
            name: reqBody.name
        });
        return { status: true, statusCode: 200, message: "Level Management updated successfully.", data: levelManagements };
    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during Level Management update.", data: {} };
    }
};
exports.updateStatus = async (reqBody) => {
    try {
        const levelManagement = await LevelManagement.update(
            {
                status: reqBody.status
            },
            { where: { id: reqBody.id } }
        );
        return { status: true, statusCode: 200, message: "Status Changed Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};
exports.upsertLevelProducts = async (levelId, productIds, hotListId) => {
    try {
        const uniqueProductIds = [...new Set(productIds)];
        const results = [];
        for (let i = 0; i < uniqueProductIds.length; i++) {
            const productId = uniqueProductIds[i];

            const [levelProduct, created] = await LevelProduct.findOrCreate({
                where: {
                    level_id: levelId,
                    product_id: productId
                },
            });

            // If record exists, update it
            if (!created) {
                await levelProduct.update({
                    hot_list_id: hotListId,
                    display_order: i + 1
                });
            }

            results.push({
                product_id: productId,
                action: created ? 'created' : 'updated'
            });
        }

        console.log('Upsert completed:', results);
        return results;

    } catch (error) {
        console.error('Error in upsert operation:', error);
        throw error;
    }
}




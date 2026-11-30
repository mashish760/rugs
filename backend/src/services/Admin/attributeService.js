const Attribute = require("../../models/attributeModel");
const AttributeValueModel = require("../../models/attributeValueModel");
const { Op } = require("sequelize");

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10, flag } = reqBody;
        const offset = (page - 1) * limit;

        let whereCondition = {};
        if (flag !== "color") {
            whereCondition.name = { [Op.not]: "Color" };
        }
        if (search) {
            whereCondition.name = {
                [Op.and]: [
                    { [Op.like]: `%${search}%` },
                    ...(flag !== "color" ? [{ [Op.not]: "Color" }] : [])
                ],
            };
        }

        const { rows: attributes } = await Attribute.findAndCountAll({
            where: whereCondition,
            include: [
                {
                    model: AttributeValueModel,
                    as: "attribute_values",
                    attributes: ["id", "name"],
                },
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["created_at", "DESC"]],
        });
        let totalCount=await Attribute.count({where: {name:{ [Op.not]: "Color" }},});
        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                attributes,
                totalRecords: totalCount,
                totalPages: Math.ceil(totalCount / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        console.log(error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving attribute.",
            data: {},
        };
    }
};



exports.store = async (reqBody, req) => {
    try {

        const attribute = await Attribute.create({
            name: reqBody.name,
           
        });
        const attribute_value = reqBody.values.map(value => {
            return {
                attribute_id: attribute.id,
                name:value,
            };
        });
        await AttributeValueModel.bulkCreate(attribute_value);
        return { status: true, statusCode: 200, message: "Attribute Created Successfully.", data: {} };

    } catch (error) {
        console.log(error);
        return { status: false, statusCode: 500, message: "Something went wrong during attribute creation.", data: {} };
    }
};
exports.update = async (reqBody, reqParam) => {
  
       try {
        const attribute = await Attribute.findByPk(reqParam.id);
        if (!attribute) {
            return { status: false, statusCode: 404, message: "Attribute not found.", data: {} };
        }
        // Update attribute fields
        await attribute.update({
            name: reqBody.name,
           
        });

        // Fetch existing values
        const existingValues = await AttributeValueModel.findAll({
            where: { attribute_id: attribute.id }
        });

        const existingNames = existingValues.map(val => val.name);
        const newNames = reqBody.values;

        // Identify values to delete and add
        const valuesToDelete = existingValues.filter(val => !newNames.includes(val.name));
        const valuesToAdd = newNames.filter(name => !existingNames.includes(name));

        // Delete removed values
        await AttributeValueModel.destroy({
            where: {
                attribute_id: attribute.id,
                name: valuesToDelete.map(v => v.name)
            }
        });
        // Add new values
        const attributeValues = valuesToAdd.map(value => ({
            attribute_id: attribute.id,
            name: value
        }));

        if (attributeValues.length) {
            await AttributeValueModel.bulkCreate(attributeValues);
        }

        return { status: true, statusCode: 200, message: "Attribute updated successfully.", data: {} };

    } catch (error) {
        console.error(error);
        return { status: false, statusCode: 500, message: "Something went wrong during attribute update.", data: {} };
    }

};


const { fn, col, Op } = require("sequelize");
const HsnCode = require("../../models/HsnCodeModel");

exports.store = async (code) => {
    try {
        const hsnCodeExists = await HsnCode.findOne({ where: { code } });
        if (hsnCodeExists) {
            return {
                status: false,
                statusCode: 400,
                message: `Code already exists!`,
                data: {}
            }
        }

        const hsnCode = await HsnCode.create({ code });

        return {
            status: true,
            statusCode: 200,
            message: "HSN Code saved successfully.",
            data: {}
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

exports.update = async (data) => {
    try {
        const hsnCodeId = data.id;
        const code = data.code;

        const hsnCode = await HsnCode.findByPk(hsnCodeId);
        if (!hsnCode) {
            return {
                status: false,
                statusCode: 400,
                message: `No data found!`,
                data: {}
            };
        }

        const codeExists = await HsnCode.findOne({ where: { code, id: { [Op.not]: hsnCodeId } } });
        if (codeExists) {
            return {
                status: false,
                statusCode: 400,
                message: `Code already exists!`,
                data: {}
            }
        }

        await hsnCode.update({ code });

        return {
            status: true,
            statusCode: 200,
            message: "HSN Code saved successfully.",
            data: {}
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

exports.list = async ({ page, pageSize, search, id }) => {
    try {
        let whereClause = {};
        if ( id ) whereClause.id = id;
        if ( search ) whereClause.code = { [Op.like]: `%${ search }%` };

        const { rows: hsnCodes, count} = await HsnCode.findAndCountAll({
            where: whereClause,
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully!",
            data: { hsnCodes, count }
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

exports.delete = async ({ id }) => {
    try {
        const deletedRows = await HsnCode.destroy({
            where: { id },
        });

        if (deletedRows == 0) {
            return {
                status: true,
                statusCode: 200,
                message: "Data not found or already deleted!",
                data: [],
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Data deleted successfully!",
            data: {}
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

exports.toggleStatus = async ({ id }) => {
    try {
        const hsnCode = await HsnCode.findByPk(id);

        if (!hsnCode) {
            return {
                status: true,
                statusCode: 200,
                message: "ID not found.",
                data: [],
            };
        }

        hsnCode.status = !hsnCode.status
        await hsnCode.save();

        return {
            status: true,
            statusCode: 200,
            message: "Status toggled successfully!",
            data: {}
        };
    } catch (err) {
        console.error(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data.",
            data: [],
        };
    }
};

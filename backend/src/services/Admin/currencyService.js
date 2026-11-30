const { sequelize } = require("../../models");
const Currency = require("../../models/currencyModel");

exports.store = async (data) => {
    try {
        const currency = await Currency.create(data)

        return {
            status: true,
            statusCode: 200,
            message: "New currency created successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during currency creation.",
            data: {}
        };
    }
};

exports.update = async (data) => {
    try {
        const id = data.id;
        delete data.id;

        const curreny = await Currency.findByPk(id);
        if (!curreny) {
            return {
                status: true,
                statusCode: 400,
                message: "Currency not found!.",
                data: {}
            };
        }

        await curreny.update(data);

        return {
            status: true,
            statusCode: 200,
            message: "Currency updated successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during currency creation.",
            data: {}
        };
    }
};

exports.list = async ({ page, pageSize, id }) => {
    try {
        let whereClause = {};
        if ( id ) whereClause.id = id;

        const { rows: currencies, count} = await Currency.findAndCountAll({
            where: whereClause,
            order: [["created_at", "ASC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Currencies fetched successfully.",
            data: { currencies, count }
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong while fetching data!",
            data: {}
        };
    }
};

exports.delete = async (currencyId) => {
    try {
        const deletedCount = await Currency.destroy({ where: { id: currencyId } });
        if ( deletedCount === 0 ) {
            return {
                status: false,
                statusCode: 404,
                message: "Currency not found or already deleted.",
                data: {}
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Currency deleted successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during currency deletion.",
            data: {}
        };
    }
};

exports.setDefault = async (currencyId) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            await Currency.update({ is_default: false }, { where: { is_default: true }, transaction });
    
            const currency = await Currency.findByPk(currencyId, { transaction });
            if (!currency) {
                await transaction.rollback();
                return {
                    status: true,
                    statusCode: 400,
                    message: "Currency not found!.",
                    data: {}
                };
            }

            currency.is_default = true;

            await currency.save({ transaction });
            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Currency updated successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during currency creation.",
            data: {}
        };
    }
};
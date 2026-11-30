const { fn, col, Op } = require("sequelize");
const DeliveryPartner = require("../../models/deliveryPartnerModel.js");

exports.store = async (name) => {
    try {
        const deliveryPartnerExists = await DeliveryPartner.findOne({ where: { name } });
        if (deliveryPartnerExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists!`,
                data: {}
            };
        }

        const deliveryPartner = await DeliveryPartner.create({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Data saved successfully.",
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
        const deliveryPartnerId = data.id;
        const name = data.name;

        const deliveryPartner = await DeliveryPartner.findByPk(deliveryPartnerId);
        if (!deliveryPartner) {
            return {
                status: false,
                statusCode: 400,
                message: `Delivery partner not found!`,
                data: {}
            };
        }

        const nameExists = await DeliveryPartner.findOne({ where: { name, id: { [Op.not]: deliveryPartnerId } } });
        if (nameExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists!`,
                data: {}
            }
        }

        await deliveryPartner.update({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Data saved Successfully.",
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

exports.list = async () => {
    try {
        // Fetch feature groups
        const deliveryPartners = await DeliveryPartner.findAll({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data fetched successfully!",
            data: deliveryPartners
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
        const deletedRows = await DeliveryPartner.destroy({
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
            message: "Delivery partner deleted successfully!",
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

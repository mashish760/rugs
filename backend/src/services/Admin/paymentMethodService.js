const { fn, col, Op } = require("sequelize");
const PaymentMethod = require("../../models/paymentMethodModel");

exports.store = async (name) => {
    try {
        const paymentMethodExists = await PaymentMethod.findOne({ where: { name } });
        if (paymentMethodExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists in Payment Methods!`,
                data: {}
            }
        }

        const paymentMethod = await PaymentMethod.create({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Payment Method saved Successfully.",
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
        const paymentMethodId = data.id;
        const name = data.name;

        const paymentMethod = await PaymentMethod.findByPk(paymentMethodId);
        if (!paymentMethod) {
            return {
                status: false,
                statusCode: 400,
                message: `Payment method not found!`,
                data: {}
            };
        }

        const paymentMethodExists = await PaymentMethod.findOne({ where: { name, id: { [Op.not]: paymentMethodId } } });
        if (paymentMethodExists) {
            return {
                status: false,
                statusCode: 400,
                message: `${name} already exists in payment methods!`,
                data: {}
            }
        }

        await paymentMethod.update({ name });

        return {
            status: true,
            statusCode: 200,
            message: "Payment Method saved Successfully.",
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
        const paymentMethods = await PaymentMethod.findAll({
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Payment methods fetched successfully!",
            data: paymentMethods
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
        const deletedRows = await PaymentMethod.destroy({
            where: { id },
        });

        if (deletedRows == 0) {
            return {
                status: true,
                statusCode: 200,
                message: "Payment method not found or already deleted!",
                data: [],
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Payment method deleted successfully!",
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

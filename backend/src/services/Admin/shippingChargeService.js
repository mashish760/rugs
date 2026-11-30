const { Op } = require("sequelize");
const Page = require("../../models/pageModel");
const ShippingCharge = require("../../models/shippingChargesModel");

exports.store = async (data) => {
    try {
        const nameExists = await ShippingCharge.findOne({
            where: { charge_name: data.charge_name }
        });

        if (nameExists) {
            return {
                status: false,
                statusCode: 400,
                message: "Name - 'Shipping charge' already exists!.",
                data: {}
            };
        }

        // console.log("data:", data)

        const shippingCharge = await ShippingCharge.create(data);

        return {
            status: true,
            statusCode: 200,
            message: "New shipping charge created successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page creation.",
            data: {}
        };
    }
};

exports.update = async ({id, data}) => {
    try {
        const shippingCharge = await ShippingCharge.findByPk(id);
        if (!shippingCharge) {
            return {
                status: true,
                statusCode: 400,
                message: "Shipping charge not found!",
                data: {}
            };
        }

        const nameExists = await ShippingCharge.findOne({
            where: {
                [Op.and]: [
                    { charge_name: data.charge_name },
                    { id: { [Op.ne]: id } }
                ]
            },
            attributes: ["id"]
        });

        if (nameExists) {
            return {
                status: false,
                statusCode: 400,
                message: `Shipping charge named '${data.charge_name}' already exists`,
                data: {}
            };
        }

        await shippingCharge.update(data);

        return {
            status: true,
            statusCode: 200,
            message: "Shipping charge updated successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during shipping charge updation!",
            data: {}
        };
    }
};

exports.list = async ({ page, pageSize, id }) => {
    try {
        let whereClause = {};
        if ( id ) whereClause.id = id;

        const { rows: shippingCharges, count} = await ShippingCharge.findAndCountAll({
            where: whereClause,
            order: [["created_at", "DESC"]],
            limit: pageSize,
            offset: (page - 1) * pageSize,
            raw: true,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Shipping Charge(s) fetched successfully.",
            data: { shippingCharges, count }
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

exports.delete = async (pageId) => {
    try {
        const deletedCount = await ShippingCharge.destroy({ where: { id: pageId } });
        if ( deletedCount === 0 ) {
            return {
                status: false,
                statusCode: 404,
                message: "Shipping Charge not found or already deleted.",
                data: {}
            };
        }

        return {
            status: true,
            statusCode: 200,
            message: "Shipping Charge deleted successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong during page deletion.",
            data: {}
        };
    }
};
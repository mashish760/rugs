const UserAddress = require("../../models/userAddressModel");

const { Op } = require("sequelize");
const User = require("../../models/userModel");
const { sequelize } = require("../../models");

exports.list = async (reqBody) => {
    try {
        const { search, page = 1, limit = 10, user_id } = reqBody;
        const offset = (page - 1) * limit;
        const whereCondition = {
            user_id,
            ...(search && {
                first_name: {
                    [Op.like]: `%${search}%`,
                },
            }),
        };

        const { rows: user_address, count } = await UserAddress.findAndCountAll({
            where: whereCondition,
            attributes: [
                "id", "first_name", "last_name", "country", "pincode",
                "address", "aportment", "city", "state", "phone_number", "email", "default"
            ],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [["default", "DESC"]],
        });

        return {
            status: true,
            statusCode: 200,
            message: "Data retrieved successfully.",
            data: {
                user_address,
                totalRecords: count,
                totalPages: Math.ceil(count / limit),
                currentPage: parseInt(page),
            },
        };
    } catch (error) {
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving UserAddress.",
            data: {},
        };
    }
};

exports.store = async (reqBody, req) => {
    try {
        const transaction = await sequelize.transaction();
        try {
            const user = await User.findByPk(reqBody.user_id, { transaction });
            if (!user.first_name) {
                user.first_name = reqBody.first_name,
                user.last_name = reqBody.last_name

                await user.save({ transaction });
            }

            const addressCount = await UserAddress.count({
                where: { user_id: reqBody.user_id }
            });
            const isDefault = addressCount === 0 ? 1 : 0;
            const UserAddresss = await UserAddress.create({
                user_id: reqBody.user_id,
                first_name: reqBody.first_name,
                last_name: reqBody.last_name,
                country: reqBody.country,
                pincode: reqBody.pincode,
                address: reqBody.address,
                aportment: reqBody.aportment,
                city: reqBody.city,
                state: reqBody.state,
                phone_number: reqBody.phone_number,
                email: reqBody.email,
                default: isDefault
            }, { transaction });
            
            await transaction.commit();
            return { status: true, statusCode: 200, message: "User Address Created Successfully.", data: UserAddresss };
        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    } catch (error) {
        return { status: false, statusCode: 500, message: "Something went wrong during User Address creation.", data: {} };
    }
};

exports.update = async (reqBody, reqParam) => {
    try {
        const UserAddresss = await UserAddress.findByPk(reqParam.id); 
        if (!UserAddresss) {
            return { status: false, statusCode: 404, message: "User Address not found.", data: {} };
        }
        await UserAddresss.update({
            user_id: reqBody.user_id,
            first_name: reqBody.first_name,
            last_name: reqBody.last_name,
            country: reqBody.country,
            pincode: reqBody.pincode,
            address: reqBody.address,
            aportment: reqBody.aportment,
            city: reqBody.city,
            state: reqBody.state,
            phone_number: reqBody.phone_number,
            email: reqBody.email,
            default: reqBody.default
        });

        return { status: true, statusCode: 200, message: "User Address updated successfully.", data: UserAddresss }; 
    } catch (error) {
        
        return { status: false, statusCode: 500, message: "Something went wrong during UserAddress update.", data: {} };
    }
};

exports.updateStatus = async (reqBody, reqParam) => {
    try {
        const addressToDelete = await UserAddress.findOne({
            where: { id: reqParam.id }
        });
        const userId = addressToDelete.user_id;
        const default_remove = await UserAddress.update(
            {   default: 0
            },  
            { where: { user_id: userId } }
        );
        const set_defaut = await UserAddress.update(
            {   default: 1
            },  
            { where: { id: reqParam.id } }
        );
        return { status: true, statusCode: 200, message: "Address mark as default Successfully.", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};

exports.destroy = async (reqParam) => {
    try {
        const address = await UserAddress.destroy({
            where: { id: reqParam.id }
        });

        return { status: true, statusCode: 200, message: "Address deleted Successfully", data: {} };
    } catch (error) {
        return { status: false, statusCode: 422, message: "Something went wrong.", data: {} };

    }
};

const bcrypt = require("bcrypt");
const { Op } = require("sequelize");
const User = require("../../models/adminModel");
const Role = require("../../models/roleModel");
const Permission = require("../../models/permissionModel");

exports.getProfile = async (userId) => {
    try {
        const user = await User.findByPk(userId, {
            include: [
                {
                    model: Role,
                    attributes: ["id", "name"],
                    include: [
                        {
                            model: Permission,
                            attributes: ["id", "name"],
                            through: {
                                attributes: [],
                            },
                        },
                    ],
                },
            ],
            attributes: ["id", "name", "email"],
        });
        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        };

        return {
            status: true,
            statusCode: 200,
            message: "Profile retrieved successfully.",
            data: user,
        };
    } catch (error) {
        console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving profile!",
            data: {},
        };
    }
};

exports.updateProfile = async (userId, data) => {
    try {
        const user = await User.findByPk(userId);
        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        };

        if (data.email) {
            const existingUser = await User.findOne({
                where: {
                    email: data.email,
                    id: { [Op.ne]: userId },
                },
            });
            if (existingUser) {
                return {
                    status: false,
                    statusCode: 400,
                    message: "Email already exists!",
                    data: {},
                };
            }
        }

        if (data.role_id) {
            const roleExists = await Role.findByPk(data.role_id, {raw: true});
            if (!roleExists) {
                return {
                    status: false,
                    statusCode: 404,
                    message: "Role not found!",
                    data: {},
                };
            }
        }
        
        await user.update({
            name: data.name ?? user.name,
            email: data.email ?? user.email,
            role_id: data.role_id ?? user.role_id,
        });
        
        return {
            status: true,
            statusCode: 200,
            message: "Profile updated successfully.",
            data: user,
        };
    } catch (error) {
        console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while updating profile!",
            data: {},
        };
    }
};

exports.updatePassword = async (userId, currentPassword, newPassword) => {
    try {
        const user = await User.findByPk(userId);
        if (!user) return {
            status: false,
            statusCode: 404,
            message: "User not found!",
            data: {},
        };

        const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordValid) return {
            status: false,
            statusCode: 400,
            message: "Invalid current password!",
            data: {},
        };

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await user.update({
            password: hashedPassword,
        });

        return {
            status: true,
            statusCode: 200,
            message: "Password updated successfully.",
            data: {},
        };
    } catch (error) {
        console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while updating password!",
            data: {},
        };
    }
};
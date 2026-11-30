const { fn, col, Op } = require("sequelize");
const Role = require("../../models/roleModel.js");
const { sequelize } = require("../../models/index.js");
const Permission = require("../../models/permissionModel.js");
const RolePermission = require("../../models/rolePermissionModel.js");
const User = require("../../models/userModel.js");
const Admin = require("../../models/adminModel.js");

exports.store = async ({ roleName, permissionIds }) => {
    try {
        if (!permissionIds.length) {
            return {
                status: false,
                statusCode: 422,
                message: "A role must contain at least one permission!",
                data: {}
            };
        }

        const existingRole = await Role.findOne({ 
            where: { name: roleName },
            raw: true
        });

        if (existingRole) {
            return {
                status: false,
                statusCode: 409,
                message: "Role already exists!",
                data: {}
            };
        }

        const transaction = await sequelize.transaction();
        try {
            const newRole = await Role.create({ name: roleName }, { transaction });
            await newRole.setPermissions(permissionIds, { transaction });

            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Role saved successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: err.name == "SequelizeForeignKeyConstraintError" ? "Invalid permissions" : "Something went wrong!",
            data: {}
        };
    }
};

exports.update = async ({ id, name, permissionIds }) => {
    try {
        if (!permissionIds.length) {
            return {
                status: false,
                statusCode: 422,
                message: "A role must contain at least one permission!",
                data: {}
            };
        }

        const role = await Role.findByPk(id);
        if (!role) {
            return {
                status: false,
                statusCode: 404,
                message: "Role not found!",
                data: {}
            };
        }

        const roleNameExists = await Role.findOne({
            where: { name, id: { [Op.ne]: id } },
            raw: true
        });

        if (roleNameExists) {
            return {
                status: true,
                statusCode: 409,
                message: "Role already exists!",
                data: {}
            };
        }

        const transaction = await sequelize.transaction();
        try {
            await role.update({ name }, { transaction });
            await role.setPermissions(permissionIds, { transaction });

            await transaction.commit();
        } catch (err) {
            await transaction.rollback();
            throw err;
        }

        return {
            status: true,
            statusCode: 200,
            message: "Role updated successfully.",
            data: {}
        };
    } catch (err) {
        console.log(err);
        return {
            status: false,
            statusCode: 500,
            message: "Something went wrong!",
            data: {}
        };
    }
};

exports.roleList = async () => {
    try {
        let roles = await Role.findAll({
            include: [
                { model: Permission, through: {attributes: []} }
            ]
        });

        return {
            status: true,
            statusCode: 200,
            message: "Roles retrieved successfully.",
            data: roles,
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving roles!",
            data: {},
        };
    }
};

exports.permissionList = async () => {
    try {
        const permissions = await Permission.findAll({ raw: true });

        return {
            status: true,
            statusCode: 200,
            message: "Permissions retrieved successfully.",
            data: permissions,
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while retrieving permissions!",
            data: {},
        };
    }
};

exports.delete = async ({ id }) => {
    try {
        const roleExists = await Role.findByPk(id, { raw: true });
        if (!roleExists) {
            return {
                status: false,
                statusCode: 404,
                message: "Role not found!",
                data: {}
            };
        }

        const roleInUse = await Admin.findOne({
            where: { role_id: id },
            raw: true
        });
        if (roleInUse) {
            return {
                status: false,
                statusCode: 409,
                message: "Can't delete a role assigned to a user!",
                data: {}
            };
        }

        await Role.destroy({ where: { id } });

        return {
            status: true,
            statusCode: 200,
            message: "Role deleted successfully.",
            data: {},
        };
    } catch (error) {
        // console.log("error:", error);
        return {
            status: false,
            statusCode: 422,
            message: "Something went wrong while deleting role!",
            data: {},
        };
    }
};

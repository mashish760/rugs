const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Permission = require("./permissionModel.js");
const RolePermission = require("./rolePermissionModel.js");

const Role = sequelize.define("Role", {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false,
    }
}, {
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    deletedAt: "deletedAt",
    underscored: true,
    paranoid: true
});

Role.associate = (models) => {
    Role.belongsToMany(models.Permission, {
        foreignKey: "role_id",
        through: RolePermission,
        onDelete: "CASCADE",
    });

    Role.hasMany(models.admins, {
        foreignKey: "role_id",
        onDelete: "CASCADE",
    });
}

module.exports = Role;

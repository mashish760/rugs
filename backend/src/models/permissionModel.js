const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const RolePermission = require("./rolePermissionModel.js");

const Permission = sequelize.define('Permission', {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    name: {
        type: Sequelize.STRING,
        allowNull: false,
    },
    comments: {
        type: Sequelize.STRING,
        allowNull: true,
    },
}, {
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    deletedAt: "deletedAt",
    underscored: true,
    paranoid: true
});

Permission.associate = (models) => {
    Permission.belongsToMany(models.Role, {
        foreignKey: "permission_id",
        through: RolePermission,
        onDelete: "CASCADE",
    });
};

module.exports = Permission;



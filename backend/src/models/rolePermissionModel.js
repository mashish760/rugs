const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const RolePermission = sequelize.define('RolePermission', {
    id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        allowNull: false,
        primaryKey: true
    },
    role_id: {
        type: Sequelize.INTEGER,
        references: {
            model: "Role",
            key: 'id'
        }
    },
    permission_id: {
        type: Sequelize.INTEGER,
        references: {
            model: "Permission",
            key: 'id'
        }
    }
}, {
    createdAt: "createdAt",
    updatedAt: "updatedAt",
    deletedAt: "deletedAt",
    underscored: true,
    // paranoid: true
});

module.exports = RolePermission;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Admin = sequelize.define(
    "admins",
    {
        id: {
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: Sequelize.STRING,
            defaultValue: null,
        },
        email: {
            type: Sequelize.STRING,
            defaultValue: null,
        },
        password: {
            type: Sequelize.STRING,
            defaultValue: null,
        },
        role: {
            type: Sequelize.ENUM("admin", "staff"),
            defaultValue: "admin",
        },
		role_id: {
			type: Sequelize.INTEGER,
			allowNull: true
		}
    },
    {
        tableName: "admins",
        createdAt: "created_at",
        updatedAt: "updated_at",
        underscored: true,
        timestamps: true,
    }
);

Admin.associate = (models) => {
	Admin.belongsTo(models.Role, {
		foreignKey: "role_id",
		onDelete: "SET NULL",
	});
};

module.exports = Admin;

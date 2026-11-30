const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Enquiry = sequelize.define(
    "enquiry",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        status: {
            type: DataTypes.ENUM("Unread", "Read", "Resolved"),
            defaultValue: "Unread"
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
        }
    },
    {
        tableName: "enquiries",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

Enquiry.associate = (models) => {
    Enquiry.belongsTo(models.users, {
        foreignKey: "user_id",
        as: "user",
        constraints: false,
    });

    Enquiry.hasMany(models.enquiry_detail, {
        foreignKey: "enquiry_id",
        constraints: true
    })
};

module.exports = Enquiry;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const EnquiryDetail = sequelize.define(
    "enquiry_detail",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        enquiry_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        description: {
            type: DataTypes.STRING,
            allowNull: true,
        }
    },
    {
        tableName: "enquiry_detail",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

EnquiryDetail.associate = (models) => {
    EnquiryDetail.belongsTo(models.Product, {
        foreignKey: "product_id",
        constraints: true,
    });
};

module.exports = EnquiryDetail;

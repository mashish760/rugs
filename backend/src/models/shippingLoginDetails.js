const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const ShippingLoginDetails = sequelize.define(
  "ShippingLoginDetails",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    shipping_provider_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    token: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "shipping_login_details",
    timestamps: true,
    underscored: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

module.exports = ShippingLoginDetails;

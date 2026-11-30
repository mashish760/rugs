const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database.js");
const Category = require("./categoryModel.js");

const ProductFailedOrSkipped = sequelize.define(
  "ProductFailedOrSkipped",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    detail: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    product_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    field: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    status: {
      type: DataTypes.ENUM("Failed", "Skipped", "Success"),
      defaultValue: "Success",
    },
  },
  {
    tableName: "product_failed_or_skipped",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);
module.exports = ProductFailedOrSkipped;

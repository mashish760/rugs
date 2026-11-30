const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");

const RecentView = sequelize.define(
  "RecentView",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    platform_id: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    
  },
  {
    tableName: "recent_views",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);


module.exports = RecentView;

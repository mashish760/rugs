const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const suggestUsModel = sequelize.define(
  "suggest_us_model",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    suggestion: {
      type: DataTypes.TEXT,
      allowNull: false,
    },   
  },
  {
    tableName: "suggest_us_model",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);




module.exports = suggestUsModel;

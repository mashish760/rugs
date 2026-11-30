const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Color = sequelize.define(
  "Color",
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
    color_code: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
  },
  {
    tableName: "colors",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);




module.exports = Color;

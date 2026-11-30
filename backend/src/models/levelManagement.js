const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const LevelManagement = sequelize.define(
  "LevelManagement",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    }
  },
  {
    tableName: "level_managements",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

module.exports = LevelManagement;

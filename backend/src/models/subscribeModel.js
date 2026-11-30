const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Subscribe = sequelize.define(
  "subscribes",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    email: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
  },
  {
    tableName: "subscribes",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);
module.exports = Subscribe;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const City = sequelize.define(
  "City",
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
    state_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "cities",
    timestamps: false, 
  }
);

module.exports = City;

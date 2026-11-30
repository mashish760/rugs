const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const State = sequelize.define(
  "State",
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
    country_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
  },
  {
    tableName: "states",
    timestamps: false,
   
  }
);




module.exports = State;

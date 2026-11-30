const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Country = sequelize.define(
  "Country",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    shortname: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    phonecode: {
        type: DataTypes.STRING,
        allowNull: true,
      },
  },
  {
    tableName: "countries",
    timestamps: false,
   
  }
);




module.exports = Country;

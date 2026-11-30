const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const ContactUS = sequelize.define(
  "ContactUS",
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
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mobile: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    
  },
  {
    tableName: "contact_us",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);




module.exports = ContactUS;

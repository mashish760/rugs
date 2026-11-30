const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const CompanyDetail = sequelize.define(
  "CompanyDetail",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    email: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    phone: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    address: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    pin: {
      type: Sequelize.STRING(6),
      defaultValue: null,
    },
    pan: {
      type: Sequelize.STRING(10),
      defaultValue: null,
    },
    gstin: {
      type: Sequelize.STRING(15),
      defaultValue: null,
    },
    city: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    state: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
  },
  {
    tableName: "company_details",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = CompanyDetail;

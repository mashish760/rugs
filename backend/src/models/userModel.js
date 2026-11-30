const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const User = sequelize.define(
  "users",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    first_name: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    last_name: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    email: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    mobile_number: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    received_sms: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    received_email: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    password: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    gmail: {
      type: Sequelize.TEXT,
      defaultValue: null,
    },
    apple: {
      type: Sequelize.TEXT,
      defaultValue: null,
    },
    device_token: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    device_type: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    role: {
      type: Sequelize.ENUM('b2c', 'b2b'),
      defaultValue: 'b2c',
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
    profile: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    source: {
      type: DataTypes.ENUM("Web", "Mobile", "Admin"),
      defaultValue: "Mobile"
    },
    wallet: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0,
    },
    company_name: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    pin_code: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    state: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    business_details: {
      type: Sequelize.STRING,
      defaultValue: null,
    }
  },
  {
    tableName: "users",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = User;

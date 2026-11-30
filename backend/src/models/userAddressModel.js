const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const UserAddress = sequelize.define(
  "user_address",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: Sequelize.INTEGER,
      defaultValue: null,
    },
    first_name: {
        type: Sequelize.STRING,
        defaultValue: null,
      },
    last_name: {
        type: Sequelize.STRING,
        defaultValue: null,
      },
    country: {
        type: Sequelize.STRING,
        defaultValue: null,
      },
    pincode: {
        type: Sequelize.STRING,
        defaultValue: null,
    },
    address: {
        type: Sequelize.STRING,
        defaultValue: null,
    },
    aportment: {
        type: Sequelize.STRING,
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
    phone_number: {
        type: Sequelize.STRING,
        defaultValue: null,
    },
    email: {
      type: Sequelize.STRING,
      allowNull: false
    },
    default: {
        type: Sequelize.STRING,
        defaultValue: 0,
    }, 
  },
  {
    tableName: "user_address",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
    paranoid: true
  }
);

module.exports = UserAddress;

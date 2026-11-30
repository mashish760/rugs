const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Sms = sequelize.define(
  "sms",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_type: {
      type: Sequelize.ENUM("b2c, b2b"),
      allowNull: false,
    },
    user_name: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    phone: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    text: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    source: {
      type: DataTypes.ENUM("Web", "Mobile", "Admin"),
      allowNull: false,
    },
  },
  {
    tableName: "sms",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = Sms;

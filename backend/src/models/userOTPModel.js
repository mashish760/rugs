const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const UserOtp = sequelize.define(
  "user_otp",
  {
    id: {
      type: Sequelize.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    otp: {
      type: Sequelize.STRING,
      defaultValue: null,
    },
    type: {
      type: DataTypes.ENUM("email", "mobile"),
      defaultValue: null,
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    tableName: "user_otp",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = UserOtp;

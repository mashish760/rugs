const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const ReturnSetting = sequelize.define(
  "ReturnSetting",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    return_window: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    },
    max_days_for_refund: {
      type: DataTypes.INTEGER,
      defaultValue: 7,
    },
    upload_image_required: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    return_pickup_enabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    allow_return_for_cod: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    refund_to_wallet: {
      // type: DataTypes.ENUM("Wallet", "Original Source"),
      type:DataTypes.BOOLEAN,
      defaultValue: true,
    },
    refund_to_original_source: {
      type: DataTypes.BOOLEAN,
      defaultValue:false,
    }
  },
  {
    tableName: "return_settings",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = ReturnSetting;

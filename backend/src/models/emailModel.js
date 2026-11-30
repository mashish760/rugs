const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Email = sequelize.define(
  "emails",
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
    email_id: {
      type: Sequelize.STRING,
      allowNull: false,
    },
    text: {
      type: Sequelize.INTEGER,
      allowNull: false,
    },
    source: {
      type: DataTypes.ENUM("Web", "Mobile", "Admin"),
      defaultValue: "Mobile"
    },
  },
  {
    tableName: "emails",
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
    timestamps: true,
  }
);

module.exports = Email;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Attribute = sequelize.define(
  "Attribute",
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
    style: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
  },
  {
    tableName: "attributes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);


Attribute.associate = (models) => {
    Attribute.hasMany(models.AttributeValueModel, {
        foreignKey: "attribute_id",
        as: "attribute_values",  // Make sure alias matches
    });
};

module.exports = Attribute;

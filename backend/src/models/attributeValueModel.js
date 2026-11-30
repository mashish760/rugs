const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Attribute = require("./attributeModel.js");

const AttributeValueModel = sequelize.define(
  "AttributeValueModel",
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
    attribute_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Attribute,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    color_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
  },
  {
    tableName: "attribute_values",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

AttributeValueModel.belongsTo(Attribute, {
  foreignKey: 'attribute_id',
  as: 'attribute',
});

module.exports = AttributeValueModel;

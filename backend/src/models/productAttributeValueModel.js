const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const Color = require("./colorModel.js");
const Attribute = require("./attributeModel.js");
const ProductAttribute = require("./productAttributeModel.js");
const AttributeValueModel = require("./attributeValueModel.js");

const ProductAttributeValue = sequelize.define(
  "ProductAttributeValue",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_attribute_id: {
        type: Sequelize.INTEGER,
        references: {
            model:ProductAttribute,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    attribute_value_id: {
        type: Sequelize.INTEGER,
        references: {
            model:AttributeValueModel,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
  },
  {
    tableName: "product_attribute_values",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductAttributeValue.associate = (models) => {
  ProductAttributeValue.belongsTo(models.AttributeValueModel, {
      foreignKey: "attribute_value_id",
      as: "attribute_value",
  });

}
ProductAttribute.hasMany(ProductAttributeValue, {
  foreignKey: 'product_attribute_id'
});

// ProductAttributeValue belongsTo ProductAttribute
ProductAttributeValue.belongsTo(ProductAttribute, {
  foreignKey: 'product_attribute_id'
});
module.exports = ProductAttributeValue;

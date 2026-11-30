const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const ProductVariant = require("./productVariantModel.js");
const AttributeValue = require("./attributeValueModel.js");

const ProductVariantCombination = sequelize.define(
  "ProductVariantCombination",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Product,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    product_varient_id: {
        type: Sequelize.INTEGER,
        references: {
            model:ProductVariant,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    attribute_value_id: {
      type: Sequelize.INTEGER,
      references: {
          model:AttributeValue,
          key: 'id',
      },
      allowNull: false,
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
  },
  },
  {
    tableName: "product_variant_combinations",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductVariantCombination.belongsTo(AttributeValue, {
  foreignKey: 'attribute_value_id',
  as: 'attribute_value',
   constraints: false, 
});



module.exports = ProductVariantCombination;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const Color = require("./colorModel.js");
const Attribute = require("./attributeModel.js");

const ProductAttribute = sequelize.define(
  "ProductAttribute",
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
  },
  {
    tableName: "product_attributes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);
ProductAttribute.associate = (models) => {


  ProductAttribute.belongsTo(models.Attribute, {
      foreignKey: "attribute_id",
      as: "attribute",
  });

  ProductAttribute.hasMany(models.ProductAttributeValue, {
    foreignKey: "product_attribute_id",
  });
  
}


module.exports = ProductAttribute;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const Category = require("./categoryModel.js");

const ProductCategory = sequelize.define(
  "ProductCategory",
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
    category_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Category,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
  },
  {
    tableName: "product_categories",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductCategory.associate = (models) => {
  ProductCategory.belongsTo(models.Category, {
    foreignKey: "category_id",
    // as: "Category" 
  });

  ProductCategory.belongsTo(models.Product, {
    foreignKey: "product_id",
    as: "product"
  });
};
module.exports = ProductCategory;

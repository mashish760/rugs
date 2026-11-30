const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const Media = require("./mediaModel.js");

const ProductVariant = sequelize.define(
  "ProductVariant",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Product,
        key: "id"
      }
    },
    name: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    sku: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    stack_quantity: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0.0,
      
    },
    stock_status: {
      type: DataTypes.ENUM("yes", "no"),
      defaultValue: "no"
    },
    combination: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    main_image_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: Media,
        key: "id"
      }
    }
  },
  {
    tableName: "product_variants",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    paranoid: true
  }
);

ProductVariant.associate = (models) => {
  ProductVariant.hasMany(models.VarientImage, {
    foreignKey: "varient_id"
  });
  ProductVariant.belongsTo(models.Media, {
    foreignKey: "main_image_id",
    as: "mainImage",
  });
};



module.exports = ProductVariant;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");

const WishList = sequelize.define(
  "WishList",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    platform_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    varient_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    combination: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    
  },
  {
    tableName: "wishlists",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

WishList.associate = (models) => {
  WishList.belongsTo(models.Product, {
    foreignKey: "product_id",
    as: "Product",
    constraints: false,
  });
};

module.exports = WishList;

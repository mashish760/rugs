const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Cart = sequelize.define(
  "Cart",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    plat_form_id: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue:null,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    varient_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    total_qtn: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    tableName: "user_carts",
    createdAt: "created_at",
    updatedAt: "updated_at",
    timestamps: true,
  }
);
Cart.associate = (models) => {
  Cart.belongsTo(models.Product, {
    foreignKey: "product_id",
    as: "Product",
    constraints: false,
  });
  Cart.belongsTo(models.ProductVariant, {
    foreignKey: "varient_id",
    as: "varient_data",
    constraints: false,
  });
};

module.exports = Cart;

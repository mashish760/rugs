const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const OrderDetail = sequelize.define(
  "OrderDetail",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    order_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    product_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue:null,
    },
    varient_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_qtn: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    unit_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    sub_total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    coupon_code_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    coupon_discount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    additional_discount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    tax: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
  },
  {
    tableName: "order_details",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

OrderDetail.associate = (models) => {
  OrderDetail.belongsTo(models.Product, {
    foreignKey: "product_id", 
    as: "products", 
    constraints: false, 
  });
  OrderDetail.belongsTo(models.ProductVariant, {
    foreignKey: "varient_id", 
    as: "varients", 
    constraints: false, 
  });

  OrderDetail.belongsTo(models.Order, {
    foreignKey: "order_id", 
    constraints: false, 
  });

  OrderDetail.belongsTo(models.CouponCode, {
    foreignKey: "coupon_code_id",
    constraints: true
  });
};

module.exports = OrderDetail;

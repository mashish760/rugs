const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Order = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    order_no: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    billing_address: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    shiping_address: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    total_itmes: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    source: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    sub_total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    coupon_code_id_used: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    coupon_discount: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
    },
    tax: {
      type: DataTypes.DECIMAL(10, 2),
      defaultValue: 0.00,
    },
    shipping_charges: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    payment_status: {
      type: DataTypes.ENUM("paid", "COD", "fail"),
      defaultValue: "COD",
    },
    order_status: {
      type: DataTypes.ENUM("pending", "processing", "cancelled", "shipped", "returned", "delivered", "rejected", "failed"),
      defaultValue: "pending",
    },
    delivery_status: {
      type: DataTypes.STRING,
      defaultValue: "None",
    },
    order_type: {
      type: DataTypes.ENUM("success", "fail"),
      defaultValue: "fail",
    },
    is_refunded: {              // 0: No Refund, 1: Refund Complete, 2: Refund in process
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    supply_type: {
      type: DataTypes.ENUM("Inter-State", "Intra-State"),
      allowNull: "false",
    },
    payment_mode: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    utr_number: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    courier_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    courier_company_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    awb_code: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shipment_order_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shipment_id: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    cancellation_reason: {
      type: DataTypes.ENUM(
        "Ordered by mistake",
        "No longer needed the item",
        "Found a better price elsewhere",
        "Changed my mind",
        "Ordered the wrong item/variant (size, color, etc.)",
        "Delivery time is too long",
        "Payment failed",
        "Shipping cost is too high",
        "Other"
      ),
      allowNull: true,
    },
    other_cancellation_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cancellation_date_time: {
      type: DataTypes.DATE,
      allowNull: true
    },
    invoice: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    shipment_order_response: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    shipment_awb_response: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    delivery_scans: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    order_processed_date_time: {
      type: DataTypes.DATE,
      allowNull: true
    },
    rejection_reason: {
      type: DataTypes.ENUM(
        "High Return Rate from Customer",
        "Delivery Address Issues",
        "Stock Unavailability",
        "Suspicious/Fraudulent Activity",
        "COD Limit Exceeded",
        "First-Time Customer with High-Value Order",
        "Repeated COD Cancellations",
        "Service Unavailable in Area",
        "Product Category Restriction",
        "Internal Policy Changes",
        "Other"
      ),
      allowNull: true,
    },
    other_rejection_reason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    rejection_date_time: {
      type: DataTypes.DATE,
      allowNull: true
    },
    delivery_date: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      defaultValue: null
    } 
  },
  {
    tableName: "orders",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

Order.associate = (models) => {
  Order.belongsTo(models.users, {
    foreignKey: "user_id",
    as: "user",
    constraints: false,
  });
  Order.belongsTo(models.user_address, {
    foreignKey: "billing_address",
    as: "bill_to",
    constraints: false,
  });
  Order.belongsTo(models.user_address, {
    foreignKey: "shiping_address",
    as: "ship_to",
    constraints: false,
  });
  Order.hasMany(models.OrderDetail, {
    foreignKey: "order_id",
    as: "order_details",
    constraints: false,
  });

  Order.hasOne(models.Refund, {
    foreignKey: "order_id",
    constraints: false,
  });

  Order.hasOne(models.Return, {
    foreignKey: "order_id",
    constraints: false,
  });

  Order.hasOne(models.WalletTransaction, {
    foreignKey: "order_id",
    constraints: false,
  });

  Order.hasMany(models.CustomerReview, {
    foreignKey: "order_id",
    constraints: false,
  });
  Order.belongsTo(models.CouponCode, {
    foreignKey: "coupon_code_id",
    constraints: true,
  });

};

module.exports = Order;

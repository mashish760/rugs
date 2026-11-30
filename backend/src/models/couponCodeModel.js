const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const CouponCode = sequelize.define("CouponCode", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    heading: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    type: {
        type: DataTypes.ENUM("Fixed", "Percentage"),
        allowNull: false,
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    start_date: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    end_date: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    image_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    max_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    min_order_amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    tableName: "coupon_codes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    paranoid: true
});

CouponCode.associate = (models) => {
  CouponCode.hasMany(models.OrderDetail, {
    foreignKey: "coupon_code_id",
    constraints: true
  });
};

module.exports = CouponCode;
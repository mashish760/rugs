const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const ShippingCharge = sequelize.define("ShippingCharge", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    charge_name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    delivery_description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    cash_on_delivery: {
        type: DataTypes.BOOLEAN(),
        defaultValue: false,
    },
    prepaid: {
        type: DataTypes.BOOLEAN(),
        defaultValue: false,
    },
    out_of_state: {
        type: DataTypes.BOOLEAN(),
        defaultValue: false,
    },
    min_order_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true, 
    },
    max_order_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true, 
    }
}, {
    tableName: "shipping_charges",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: [ 'charge_name' ],
        },
    ],
});

module.exports = ShippingCharge;
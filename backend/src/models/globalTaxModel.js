const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const GlobalTax = sequelize.define("GlobalTax", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    cgst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    sgst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    igst_rate: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT(),
        allowNull: true,
    },
    is_exclusive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    },
    charge_on_shipping: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false 
    }
}, {
    tableName: "global_taxes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = GlobalTax;
const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const WalletTransaction = sequelize.define("WalletTransaction", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    type: {
        type: DataTypes.ENUM("Deposit", "Refund", "Withdrawal", "Deduction", "Loyalty Points: Added", "Loyalty Points: Redeemed", "Loyalty Points: Returned", "Loyalty Points: Cancelled"),
        allowNull: false,
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: true,                        // Mandatory for Refund and Deduction
    },
    refund_id: {                                // Mandatory for Refund
        type: DataTypes.INTEGER,
        allowNull: true
    },
    ref_num: {
        type: DataTypes.STRING,
        allowNull: true,                        // Mandatory for Deposit and Withdrawal
    },
    status: {
        type: DataTypes.ENUM("Pending", "Rejected", "Completed"),
        defaultValue: "Pending",
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    remarks: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    created_by: {
        type: DataTypes.ENUM("Admin", "Mobile", "Web"),
        defaultValue: "Mobile"
    },
}, {
    tableName: "wallet_transactions",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: ['ref_num']
        }
    ],
    paranoid: true
});

WalletTransaction.associate = (models) => {
    WalletTransaction.belongsTo(models.users, {
        foreignKey: "user_id",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    });
};



module.exports = WalletTransaction;
const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Refund = sequelize.define("Refund", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    order_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    reason: {
        type: DataTypes.ENUM(
            "Ordered by mistake",
            "No longer needed the item",
            "Found a better price elsewhere",
            "Ordered the wrong item/variant (size, color, etc.)",
            "Delivery time is too long",
            "Payment failed",
            "Shipping cost is too high",
            "Product is not as described",
            "Wrong item received",
            "Product missing parts or accessories",
            "Received a defective or damaged item",
            "Size issue",
            "Changed my mind",
            "Found a better alternative",
            "Don’t like the quality",
            "Not worth the price",
            "Item arrived too late",
            "Package was tampered with",
            "Received empty package",
            "Other"
        ),
        allowNull: false,
    },
    other_reason: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    mode_of_refund: {
        type: DataTypes.ENUM("Original Source", "Wallet"),
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM("Pending", "Rejected", "Complete"),
        allowNull: false
    },
    request_date_time: {
        type: DataTypes.DATE,
        allowNull: false
    },
    payment_date_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    amount: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    source: {
        type: DataTypes.ENUM("Admin", "Mobile", "Web"),
        defaultValue: "Mobile",
    },
}, {
    tableName: "refunds",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

Refund.associate = (models) => {
    Refund.belongsTo(models.Order, {
        foreignKey: "order_id",
        onDelete: "CASCADE",
    });
}

module.exports = Refund;
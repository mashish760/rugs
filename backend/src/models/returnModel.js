const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Return = sequelize.define("Return", {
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
    remark: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    refund_type: {
        type: DataTypes.ENUM("Wallet", "Original Source", "Hybrid"),
        allowNull: true,
    },
    request_status: {
        type: DataTypes.ENUM("Requested", "Confirmed", "Rejected"),
        allowNull: false,
        defaultValue: "Requested"
    },
    shipment_status: {
        type: DataTypes.ENUM("In-process", "Picked", "Returned"),
        allowNull: false,
        defaultValue: "In-process"
    },
    reason_for_rejection: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    delivery_status: {
        type: DataTypes.STRING,
        defaultValue: "None",
    },
    request_date_time: {
        type: DataTypes.DATE,
        allowNull: false
    },
    return_date_time: {
        type: DataTypes.DATE,
        allowNull: true
    },
    images: {
        type: DataTypes.JSON,
        allowNull: true
    },
    shipment_order_id: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    shipment_id: {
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
    source: {
        type: DataTypes.ENUM("Admin", "Mobile", "Web"),
        defaultValue: "Mobile",
    },
}, {
    tableName: "returns",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});
Return.associate = (models) => {
    Return.belongsTo(models.Order, {
        foreignKey: "order_id",
        onDelete: "CASCADE",
    });
}

module.exports = Return;
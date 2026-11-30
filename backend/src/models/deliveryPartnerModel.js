const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const DeliveryPartner = sequelize.define("DeliveryPartner", {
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
    status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    tableName: "delivery_partners",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: ['name']
        }
    ]
});

module.exports = DeliveryPartner;
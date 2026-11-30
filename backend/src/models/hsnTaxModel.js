const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const HsnTax = sequelize.define("HsnTax", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    hsn_code_id: {
        type: DataTypes.INTEGER,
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
    status: {
        type: DataTypes.BOOLEAN(),
        defaultValue: true,
    }
}, {
    tableName: "hsn_taxes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

HsnTax.associate = (models) => {
    HsnTax.belongsTo(models.HsnCode, {
        foreignKey: "hsn_code_id",
        onDelete: "cascade",
    });
};

module.exports = HsnTax;
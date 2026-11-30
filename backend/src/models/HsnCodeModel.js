const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const HsnCode = sequelize.define("HsnCode", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
        // unique: true
    },
    status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    },
}, {
    tableName: "hsn_codes",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: ['code']
        }
    ]
});

HsnCode.associate = (models) => {
    HsnCode.hasMany(models.Product, {
        foreignKey: "hsn_code",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    });

    HsnCode.hasMany(models.HsnTax, {
        foreignKey: "hsn_code_id",
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
    });
};

module.exports = HsnCode;
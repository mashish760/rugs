const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Inventory = sequelize.define("Inventory", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    product_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    variant_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
    type: {
        type: DataTypes.ENUM("Opening Balance", "Addition", "Reduction"),
        allowNull: false,
    },
    source: {
        type: DataTypes.ENUM("Auto", "Manual"),
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    remarks: {
        type: DataTypes.STRING,
        allowNull: true,
    }
}, {
    tableName: "inventories",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

Inventory.associate = function(models) {
    Inventory.belongsTo(models.ProductVariant, {
      foreignKey: "variant_id",
      as: "Variant" // Changed to match your query's 'as' value
    });
    
    // Add this if you need association with Product
    Inventory.belongsTo(models.Product, {
      foreignKey: "product_id",
      as: "product"
    });
  };


module.exports = Inventory;
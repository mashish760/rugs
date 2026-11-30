const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const FeatureProduct = sequelize.define("FeatureProduct", {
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
    feature_group_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
}, {
    tableName: "feature_products",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

FeatureProduct.associate = (models) => {
    FeatureProduct.belongsTo(models.FeatureGroup, {
        foreignKey: "feature_group_id",
        onDelete: "CASCADE",
    });

    FeatureProduct.belongsTo(models.Product, {
        foreignKey: "product_id",
        onDelete: "CASCADE",
    });
};

module.exports = FeatureProduct;
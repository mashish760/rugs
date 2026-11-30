const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Feature = sequelize.define("Feature", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    feature_group_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    image_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    }
}, {
    tableName: "features",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

Feature.associate = (models) => {
    Feature.belongsTo(models.FeatureGroup, {
        foreignKey: "feature_group_id",
        onDelete: "CASCADE",
    });

    Feature.belongsTo(models.Media, {
        foreignKey: "image_id",
        as: 'media',
        onDelete: "SET NULL", // Set image_id to NULL if Media is deleted
    });
}

module.exports = Feature;
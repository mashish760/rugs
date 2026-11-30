const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const FeatureGroup = sequelize.define("FeatureGroup", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },
}, {
    tableName: "feature_groups",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

FeatureGroup.associate = (models) => {
    FeatureGroup.belongsTo(models.Category, {
        foreignKey: "category_id",
        onDelete: "CASCADE",
    });

    FeatureGroup.hasMany(models.FeatureProduct, {
        foreignKey: "feature_group_id",
        onDelete: "CASCADE",
    });
    FeatureGroup.hasMany(models.Feature, {
        foreignKey: "feature_group_id",
        onDelete: "CASCADE",
    });
};

module.exports = FeatureGroup;
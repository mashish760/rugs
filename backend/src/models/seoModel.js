const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const SeoMeta = sequelize.define("SeoMeta", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    tags: {
        type: DataTypes.STRING,
        allowNull: false,
    },
}, {
    tableName: "seo_meta",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = SeoMeta;
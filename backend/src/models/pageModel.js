const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Page = sequelize.define("Page", {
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
    slug: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    is_visible: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
        allowNull: false,
    },
    template: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    search_engine_page_title: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    search_engine_meta_description: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    search_engine_url_handle: {
        type: DataTypes.STRING,
        allowNull: true,
    },
}, {
    tableName: "pages",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = Page;
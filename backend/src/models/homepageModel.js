const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const Homepage = sequelize.define("Homepage", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    section_name: {
        type: DataTypes.ENUM("Hero", "Content", "Carousel", "Banner", "CTA", "Grid", "SelectProduct", "ShopByBrand", "ShopByCategory", "TopSellingProduct"),
        allowNull: false,
    },
    banner_style: {                                                 // For Hero
        type: DataTypes.ENUM("Image", "Video", "Slider"),
        allowNull: true,
    },
    banner_media_ids: {                                             // For Hero
        type: DataTypes.JSON,
        allowNull: true,
    },
    heading: {                                                      // For Hero, Content, Carousel, Banner, CTA
        type: DataTypes.TEXT,
        allowNull: true,
    },
    right_heading: {                                                      // For Banner Only
        type: DataTypes.TEXT,
        allowNull: true,
    },
    sub_heading: {                                                  // For Content, Carousel
        type: DataTypes.TEXT,
        allowNull: true,
    },
    right_subheading: {                                                  // For Banner Only,
        type: DataTypes.TEXT,
        allowNull: true,
    },
    rotating_words: {                                               // For Hero
        type: DataTypes.JSON,
        allowNull: true,
    },
    description: {                                                  // For Hero, Banner, CTA
        type: DataTypes.TEXT,
        allowNull: true,
    },
    
    button_text: {                                                  // For Hero, Carousel, Banner, CTA, Grid
        type: DataTypes.STRING,
        allowNull: true,
    },
    button_url: {                                                   // For Hero, Carousel, Banner, CTA, Grid
        type: DataTypes.STRING,
        allowNull: true,
    },
    button_style: {                                                 // For Hero, Carousel, Grid
        type: DataTypes.STRING,
        allowNull: true,
    },
    logo_media_ids: {                                               // For Content
        type: DataTypes.JSON,
        allowNull: true,
    },
    grid_media_ids: {                                               // For CTA and Content
        type: DataTypes.JSON,
        allowNull: true,
    },
    background_media_ids: {                                         // For CTA and Banner and Grid
        type: DataTypes.JSON,
        allowNull: true,
    },
    new_section_product_ids: {                                         // For Select Product
        type: DataTypes.JSON,
        allowNull: true,
    },
    status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    }
}, {
    tableName: "homepages",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
});

module.exports = Homepage;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Brand = sequelize.define(
    "Brand",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        brand_image: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        slug: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        status: {
            type: DataTypes.ENUM("active", "inactive"),
            defaultValue: "active",
        },
        sequence_number: {
            type: DataTypes.INTEGER,
            allowNull: true,
        }
    },
    {
        tableName: "brands",
        timestamps: true,
        createdAt: "created_at",
        updatedAt: "updated_at",
    }
);

Brand.associate = (models) => {
    Brand.belongsTo(models.Media, {
        foreignKey: "brand_image",
        as: "brandImage",
    });

    // Brand.hasMany(models.Product, {
    //     foreignKey: 'brand_id',
    //     as: 'products',
    // });
};

module.exports = Brand;
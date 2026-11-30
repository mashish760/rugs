const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const HotListProduct = sequelize.define("HotListProduct", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    hot_list_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    product_ids: {
        type: DataTypes.JSON,
        allowNull: false,
    },
    type: {
        type: DataTypes.ENUM("Carousel", "Grid"),
        allowNull: false, 
    }
}, {
    tableName: "hot_list_products",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: ['hot_list_id', 'type'], // Composite unique key
        },
    ],
});

HotListProduct.associate = (models) => {
    HotListProduct.belongsTo(models.HotList, {
        foreignKey: "hot_list_id",
        onDelete: "CASCADE",
    });
};

module.exports = HotListProduct;
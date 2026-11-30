const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");
const Color = require("./colorModel.js");

const ProductColor = sequelize.define(
  "ProductColor",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    product_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Product,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
    color_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Color,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
  },
  {
    tableName: "product_colors",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);
ProductColor.associate = (models) => {
  ProductColor.belongsTo(models.Color, {
      foreignKey: "color_id",
     
  });
};

module.exports = ProductColor;

const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Media = require("./mediaModel.js");
const Product = require("./productModel.js");

const ProductMedia = sequelize.define(
  "ProductMedia",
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
    media_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Media,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
  },
  {
    tableName: "product_media",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductMedia.associate = (models) => {
  ProductMedia.belongsTo(models.Media, {
      foreignKey: "media_id",
     
  });
};

module.exports = ProductMedia;

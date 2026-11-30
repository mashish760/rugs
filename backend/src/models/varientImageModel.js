const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database.js");
const Media = require("./mediaModel.js");
const ProductVariant = require("./productVariantModel.js");

const VarientImage = sequelize.define(
  "VarientImage",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    varient_id: {
      type: DataTypes.INTEGER, 
      references: {
        model: ProductVariant, 
        key: "id",
      },
      allowNull: false,
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
    image_id: {
      type: DataTypes.INTEGER, 
      references: {
        model: Media, 
        key: "id",
      },
      allowNull: false,
      onDelete: "CASCADE",
      onUpdate: "CASCADE",
    },
  },
  {
    tableName: "varient_images",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    underscored: true,
  }
);

// Setting up relationships
VarientImage.belongsTo(ProductVariant, {
  foreignKey: "varient_id",
  as: "variant", 
});

VarientImage.belongsTo(Media, {
  foreignKey: "image_id",
  as: "file", 
});

module.exports = VarientImage;

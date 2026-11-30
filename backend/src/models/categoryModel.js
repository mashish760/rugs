const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Product = require("./productModel.js");

const Category = sequelize.define(
  "Category",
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
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    parent_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    image: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    hover_image: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    icon: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    meta_title: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meta_description: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meta_image: {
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
    tableName: "categories",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);


Category.associate = (models) => {
  Category.belongsTo(models.Category, {
    foreignKey: "parent_id",
    as: "parent_category",
  });
  Category.hasMany(Category, {
    as: 'subcategories',
    foreignKey: 'parent_id'
  });
  Category.belongsTo(models.Media,  {
    as: 'hoverImage',
    foreignKey: 'hover_image'
  });
  Category.belongsTo(models.Media, {
    foreignKey: "image",
    as: "imageData",
  });

  Category.belongsTo(models.Media, {
    foreignKey: "icon",
    as: "iconData",
  });

  Category.belongsTo(models.Media, {
    foreignKey: "meta_image",
    as: "metaData",
  });
  Category.hasMany(models.Product, {
    foreignKey: 'sub_category',
    as: 'products',
  });

  Category.hasMany(models.ProductCategory, {
    foreignKey: 'category_id',
    as: 'productCategories',
  });
}

module.exports = Category;

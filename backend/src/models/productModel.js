const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database.js");
const Category = require("./categoryModel.js");

const Product = sequelize.define(
  "Product",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    detail: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    technical_detail: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    slug: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    media: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    thumbnail_image: {
      type: DataTypes.INTEGER, // Foreign key to Media.id
      allowNull: true,
    },
    product_video: {
      type: DataTypes.INTEGER, // Foreign key to Media.id
      allowNull: true,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    is_shipping: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0,
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    compare_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    cost_per_item: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    profit: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    margin: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    is_featured: {
      type: DataTypes.ENUM("yes", "no"),
      defaultValue: "no",
    },
    is_trending: {
      type: DataTypes.ENUM("yes", "no"),
      defaultValue: "no",
    },
    // tags: {
    //   type: DataTypes.TEXT,
    //   allowNull: true,
    // },
    meta_title: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    meta_description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    meta_image: {
      type: DataTypes.INTEGER, // Foreign key to Media.id
      allowNull: true,
    },
    hsn_code: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    weight: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    weight_unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lenght: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    lenght_unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    height: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    height_unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    width: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    width_unit: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    tax: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    min_purchase_qtn: {
      type: Sequelize.INTEGER,
      defaultValue: 1,
    },
    max_purchase_qtn: {
      type: Sequelize.INTEGER,
      defaultValue: 1,
    },
    priority: {
      type: Sequelize.INTEGER,
      defaultValue: 0,
    },
    hover_image: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    brand_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'brands',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    },
    sub_category: {
      type: Sequelize.INTEGER,
      defaultValue: null,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive", "draft", 'archived', 'trashed'),
      defaultValue: "active",
    },
  },
  {
    tableName: "products",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);


Product.associate = (models) => {

  Product.hasMany(models.ProductCategory, {
    foreignKey: "product_id",

    //as: "ProductCategory", 
  });

  Product.hasMany(models.ProductTagModel, {
    foreignKey: "product_id",
  });

  Product.hasMany(models.ProductMedia, {
    foreignKey: "product_id",
  });

  Product.hasMany(models.ProductColor, {
    foreignKey: "product_id",
  });

  Product.hasMany(models.ProductVariant, {
    foreignKey: "product_id",
  });

  Product.hasMany(models.ProductAttribute, {
    foreignKey: "product_id",
  });

  Product.belongsTo(models.Media, {
    foreignKey: "thumbnail_image",
    as: "Thumbnail",
  });

  Product.belongsTo(models.Media, {
    foreignKey: "product_video",
    as: "video",
  });

  Product.belongsTo(models.Media, {
    foreignKey: "meta_image",
    as: "metaImage",
  });
  Product.belongsTo(models.Media, {
    foreignKey: "hover_image",
    as: "hoverImage",
  });

  Product.belongsTo(models.HsnCode, {
    foreignKey: "hsn_code",
    onDelete: "cascade",
  });

  Product.hasMany(models.OrderDetail, {
    foreignKey: "product_id",
  });
  Product.hasMany(models.Inventory, {
    foreignKey: "product_id",
  });
  Product.belongsTo(models.Brand, {
    foreignKey: "brand_id",
  });
  Product.belongsTo(models.Category, {
    foreignKey: 'sub_category',
    as: 'subCategory',
  });
};


// Exporting the model
module.exports = Product;

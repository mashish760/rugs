const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");
const Tag = require("./tagModel.js");
const Product = require("./productModel.js");

const ProductTagModel= sequelize.define(
  "ProductTagModel",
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
    tag_id: {
        type: Sequelize.INTEGER,
        references: {
            model:Tag,
            key: 'id',
        },
        allowNull: false,
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
    },
  
    
  },
  
  {
    tableName: "product_tag",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
  }
);

ProductTagModel.associate = (models) => {
  ProductTagModel.belongsTo(models.Tag, {
      foreignKey: "tag_id",
     
  });
};

module.exports = ProductTagModel;

const { Sequelize, DataTypes } = require("sequelize");
const sequelize = require("../config/database.js");

const Media = sequelize.define(
  "Media",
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
    file: {
      type: DataTypes.STRING,
      allowNull: true, 
    },
    deletedAt: {
            type: DataTypes.DATE,
            allowNull: true
        }
  },
  {
    tableName: "media",
    paranoid: true, 
    timestamps: true, 
    createdAt: "created_at",
    updatedAt: "updated_at", 
    underscored: true, 
  }
);



// Exporting the model
module.exports = Media;

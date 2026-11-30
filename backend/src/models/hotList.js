const sequelize = require("../config/database.js");
const { Sequelize, DataTypes } = require("sequelize");

const HotList = sequelize.define("HotList", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        // unique: true
    },
}, {
    tableName: "hot_lists",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: "updated_at",
    indexes: [
        {
            unique: true,
            fields: ['name']
        }
    ]
});

HotList.associate = (models) => {
    HotList.hasMany(models.HotListProduct, {
        foreignKey: "hot_list_id",
        onDelete: "CASCADE",
    });
    
};

module.exports = HotList;
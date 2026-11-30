const { DataTypes } = require('sequelize');
module.exports = (sequelize) => {
    const LevelProduct = sequelize.define('LevelProduct', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        level_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'levels',
                key: 'level_id'
            }
        },
        product_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'products',
                key: 'product_id'
            }
        },
    }, {
        tableName: 'level_products',
        timestamps: true,
        createdAt: 'created_at',
        updatedAt: false,
        indexes: [
            {
                unique: true,
                fields: ['level_id', 'product_id']
            },
            {
                fields: ['level_id']
            },
            {
                fields: ['product_id']
            },
        ]
    });

    return LevelProduct;
};
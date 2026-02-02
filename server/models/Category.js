const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    icon: {
        type: DataTypes.STRING, // Store icon name (e.g., from Lucide) or URL
        allowNull: true,
    },
    printer_location: {
        type: DataTypes.STRING, // 'Kitchen', 'Grill', 'Bar', etc.
        allowNull: true,
    }
});

module.exports = Category;

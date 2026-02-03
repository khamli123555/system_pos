const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    status: {
        type: DataTypes.ENUM('open', 'pending', 'preparing', 'ready', 'completed', 'cancelled', 'paid'),
        defaultValue: 'open',
    },
    total_amount: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0.00,
    },
    customer_name: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    table_number: {
        type: DataTypes.STRING,
        allowNull: true,
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
    order_type: {
        type: DataTypes.ENUM('dine-in', 'takeaway'),
        defaultValue: 'dine-in',
    },
    payment_method: {
        type: DataTypes.ENUM('cash', 'card', 'other'),
        allowNull: true,
    }
});

module.exports = Order;

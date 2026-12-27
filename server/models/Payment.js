const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payment = sequelize.define('Payment', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    method: {
        type: DataTypes.ENUM('cash', 'card', 'mobile'),
        allowNull: false,
    },
    amount: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
    },
    status: {
        type: DataTypes.ENUM('paid', 'refunded', 'failed'),
        defaultValue: 'paid',
    },
    payment_idempotency_key: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
    }
});

module.exports = Payment;


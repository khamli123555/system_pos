const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CashierSession = sequelize.define('CashierSession', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    cashierId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    startTime: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    endTime: {
        type: DataTypes.DATE,
        allowNull: true, // Null means session is still open
    },
    status: {
        type: DataTypes.ENUM('open', 'closed'),
        defaultValue: 'open',
    },
    startingCash: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
    },
    actualClosingCash: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    expectedClosingCash: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true,
    },
    totalSales: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
    },
    cashSales: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
    },
    cardSales: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0.00,
    },
});

module.exports = CashierSession;

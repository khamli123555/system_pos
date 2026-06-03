const sequelize = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const CashierSession = require('./CashierSession');
const Sauce = require('./Sauce');
const AuditLog = require('./AuditLog');

// Associations

// Categories have many Products
Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

// Users (Staff) create Orders
User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

// Orders have many OrderItems
Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

// Products are in OrderItems
Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

// Orders have one Payment (or many, but let's assume 1 for simplicity split payments later if needed)
Order.hasOne(Payment, { foreignKey: 'order_id' });
Payment.belongsTo(Order, { foreignKey: 'order_id' });

// Users (Cashiers) have many CashierSessions
User.hasMany(CashierSession, { foreignKey: 'cashierId' });
CashierSession.belongsTo(User, { foreignKey: 'cashierId' });

// CashierSessions have many Payments
CashierSession.hasMany(Payment, { foreignKey: 'sessionId' });
Payment.belongsTo(CashierSession, { foreignKey: 'sessionId' });

// AuditLogs associations
User.hasMany(AuditLog, { foreignKey: 'user_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });

Order.hasMany(AuditLog, { foreignKey: 'order_id' });
AuditLog.belongsTo(Order, { foreignKey: 'order_id' });

module.exports = {
    sequelize,
    User,
    Category,
    Product,
    Order,
    OrderItem,
    Payment,
    CashierSession,
    Sauce,
    AuditLog
};


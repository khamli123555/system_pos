const sequelize = require('../config/database');
const Restaurant = require('./Restaurant');
const User = require('./User');
const Category = require('./Category');
const Product = require('./Product');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const Payment = require('./Payment');
const CashierSession = require('./CashierSession');
<<<<<<< HEAD
=======
const Sauce = require('./Sauce');
>>>>>>> fec5016
const AuditLog = require('./AuditLog');

// Associations

// Restaurant Relationships
Restaurant.hasMany(User, { foreignKey: 'restaurant_id' });
User.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });

Restaurant.hasMany(Category, { foreignKey: 'restaurant_id' });
Category.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });

Restaurant.hasMany(Product, { foreignKey: 'restaurant_id' });
Product.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });

Restaurant.hasMany(Order, { foreignKey: 'restaurant_id' });
Order.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });

Restaurant.hasMany(CashierSession, { foreignKey: 'restaurant_id' });
CashierSession.belongsTo(Restaurant, { foreignKey: 'restaurant_id' });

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

<<<<<<< HEAD
// AuditLogs
User.hasMany(AuditLog, { foreignKey: 'userId' });
AuditLog.belongsTo(User, { foreignKey: 'userId' });
=======
// AuditLogs associations
User.hasMany(AuditLog, { foreignKey: 'user_id' });
AuditLog.belongsTo(User, { foreignKey: 'user_id' });

Order.hasMany(AuditLog, { foreignKey: 'order_id' });
AuditLog.belongsTo(Order, { foreignKey: 'order_id' });
>>>>>>> fec5016

module.exports = {
    sequelize,
    Restaurant,
    User,
    Category,
    Product,
    Order,
    OrderItem,
    Payment,
    CashierSession,
<<<<<<< HEAD
=======
    Sauce,
>>>>>>> fec5016
    AuditLog
};


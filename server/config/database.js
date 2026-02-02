require('dotenv').config();

const { Sequelize } = require('sequelize');

console.log('DIALECT =', process.env.DB_DIALECT); // test

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: process.env.DB_DIALECT,
        logging: false
    }
);

module.exports = sequelize;

require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

// Use SQLite database to avoid PostgreSQL setup/configuration issues on local machine
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '../database.sqlite'),
    logging: false
});

module.exports = sequelize;
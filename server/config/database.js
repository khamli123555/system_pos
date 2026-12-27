require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

<<<<<<< HEAD
const isProduction = process.env.NODE_ENV === 'production';
const isLocalhost = process.env.DATABASE_URL && process.env.DATABASE_URL.includes('localhost');

const sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    protocol: 'postgres',
    logging: false,
    dialectOptions: isProduction || !isLocalhost ? {
        ssl: {
            require: true,
            rejectUnauthorized: false
        }
    } : {}
});
=======
const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;

if (dialect === 'postgres' && process.env.DATABASE_URL) {
    sequelize = new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        logging: false,
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        }
    });
} else if (dialect === 'postgres') {
    sequelize = new Sequelize(
        process.env.DB_NAME || 'restaurant_pos',
        process.env.DB_USER || 'postgres',
        process.env.DB_PASSWORD || '',
        {
            host: process.env.DB_HOST || 'localhost',
            port: process.env.DB_PORT || 5432,
            dialect: 'postgres',
            logging: false
        }
    );
} else {
    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: path.join(__dirname, '../database.sqlite'),
        logging: false
    });
}
>>>>>>> fec5016

module.exports = sequelize;

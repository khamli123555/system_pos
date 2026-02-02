const sequelize = require('./config/database');

sequelize.authenticate()
    .then(() => console.log('✅ PostgreSQL connected'))
    .catch(err => console.error('❌ Connection error:', err));

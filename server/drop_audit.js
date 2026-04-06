const { sequelize } = require('./models');

async function dropAudit() {
    try {
        await sequelize.query('DROP TABLE IF EXISTS "AuditLogs" CASCADE;');
        console.log('Dropped AuditLogs');
    } catch (e) {
        console.error(e);
    }
    process.exit(0);
}

dropAudit();

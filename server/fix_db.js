const { sequelize } = require('./models');

async function fixDb() {
    const tables = ['Users', 'Categories', 'Products', 'Orders', 'CashierSessions', 'Payments'];

    for (const table of tables) {
        try {
            await sequelize.query(`ALTER TABLE "${table}" DROP COLUMN IF EXISTS "restaurant_id" CASCADE;`);
            console.log(`Dropped restaurant_id from ${table}`);
        } catch (e) {
            console.error(`Error dropping from ${table}:`, e.message);
        }
    }
    console.log('Done fixing DB. You can now start the server normally.');
    process.exit(0);
}

fixDb();

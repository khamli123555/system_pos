const sequelize = require('./config/database');

async function cleanUp() {
    try {
        await sequelize.authenticate();
        console.log('Connection established.');

        const [tables] = await sequelize.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public';
        `);

        for (const table of tables) {
            const tableName = table.table_name;
            const [columns] = await sequelize.query(`
                SELECT column_name
                FROM information_schema.columns
                WHERE table_name = '${tableName}';
            `);

            for (const col of columns) {
                if (col.column_name === 'restaurantId' || col.column_name === 'restaurant_id') {
                    console.log(`Found ${col.column_name} in "${tableName}", dropping...`);
                    try {
                        await sequelize.query(`ALTER TABLE "${tableName}" DROP COLUMN "${col.column_name}" CASCADE;`);
                        console.log(`Dropped ${col.column_name} from "${tableName}"`);
                    } catch (err) {
                        console.error(`Failed to drop column from "${tableName}":`, err.message);
                    }
                }
            }
        }

        const [restaurantsTables] = await sequelize.query(`
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = 'public' AND (table_name = 'Restaurants' OR table_name = 'restaurants');
        `);

        for (const table of restaurantsTables) {
            console.log(`Dropping table "${table.table_name}"...`);
            try {
                await sequelize.query(`DROP TABLE "${table.table_name}" CASCADE;`);
                console.log(`Dropped table "${table.table_name}"`);
            } catch (err) {
                console.error(`Failed to drop table "${table.table_name}":`, err.message);
            }
        }

        console.log('Cleanup complete.');
    } catch (error) {
        console.error('Database connection error:', error);
    } finally {
        await sequelize.close();
    }
}

cleanUp();

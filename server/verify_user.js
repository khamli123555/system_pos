require('dotenv').config();
const { User, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

const seedUsers = async () => {
    try {
        await sequelize.sync({ alter: true }); // Ensure enum is updated
        console.log('Database connected.');

        // 1. Admin
        const adminHash = await bcrypt.hash('password123', 10);
        const [admin, adminCreated] = await User.findOrCreate({
            where: { username: 'admin' },
            defaults: { password_hash: adminHash, role: 'admin' }
        });
        if (!adminCreated) {
            admin.password_hash = adminHash;
            admin.role = 'admin'; // Ensure role
            await admin.save();
        }
        console.log('✅ User "admin" (Admin) ready.');

        // 2. Waiter
        const waiterHash = await bcrypt.hash('password123', 10);
        const [waiter, waiterCreated] = await User.findOrCreate({
            where: { username: 'waiter1' },
            defaults: { password_hash: waiterHash, role: 'waiter' }
        });
        if (!waiterCreated) {
            waiter.password_hash = waiterHash;
            waiter.role = 'waiter';
            await waiter.save();
        }
        console.log('✅ User "waiter1" (Waiter) ready.');

        // 3. Kitchen
        const kitchenHash = await bcrypt.hash('password123', 10);
        const [kitchen, kitchenCreated] = await User.findOrCreate({
            where: { username: 'kitchen' },
            defaults: { password_hash: kitchenHash, role: 'kitchen' }
        });
        if (!kitchenCreated) {
            kitchen.password_hash = kitchenHash;
            kitchen.role = 'kitchen';
            await kitchen.save();
        }
        console.log('✅ User "kitchen" (Kitchen) ready.');

    } catch (error) {
        console.error('Error seeding users:', error);
    } finally {
        await sequelize.close();
    }
};

seedUsers();

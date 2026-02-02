require('dotenv').config();
const { User, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

const verifyUser = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const username = 'admin';
        const password = 'password123';

        const user = await User.findOne({ where: { username } });

        if (!user) {
            console.log('❌ User "admin" NOT found in database.');
            return;
        }

        console.log('✅ User "admin" found.');
        console.log('Stored Hash:', user.password_hash);

        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (isMatch) {
            console.log('✅ Password "password123" matches the hash.');
        } else {
            console.log('❌ Password "password123" DOES NOT match the hash.');
        }

    } catch (error) {
        console.error('Error verifying user:', error);
    } finally {
        await sequelize.close();
    }
};

verifyUser();

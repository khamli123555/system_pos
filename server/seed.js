const { User, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

const seedAdmin = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // Sync models just in case, though standard dev run does it
        // await sequelize.sync(); 

        const username = 'admin';
        const password = 'password123';
        const role = 'admin';

        const existingUser = await User.findOne({ where: { username } });

        if (existingUser) {
            console.log('Admin user already exists.');
            console.log('Username:', existingUser.username);
            console.log('Note: We cannot show the password as it is hashed.');
            return;
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        await User.create({
            username,
            password_hash,
            role
        });

        console.log('Admin user created successfully!');
        console.log('Username:', username);
        console.log('Password:', password);

    } catch (error) {
        console.error('Error seeding admin user:', error);
    } finally {
        await sequelize.close();
    }
};

seedAdmin();

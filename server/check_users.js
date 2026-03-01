const { sequelize, User } = require('./models');
const fs = require('fs');

async function checkUsers() {
    try {
        await sequelize.authenticate();
        const users = await User.findAll();
        let log = "USERS IN ONLINE DATABASE:\n";
        users.forEach(u => {
            log += `- Username: ${u.username} | Role: ${u.role}\n`;
        });
        fs.writeFileSync('users_log_utf8.txt', log, 'utf8');
    } catch (e) {
        console.error(e);
    } finally {
        await sequelize.close();
    }
}
checkUsers();

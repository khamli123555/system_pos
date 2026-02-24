require('dotenv').config();
const { sequelize, User } = require('./models');
const bcrypt = require('bcryptjs');

async function seedProd() {
    try {
        console.log("Connexion à la base de données...");
        await sequelize.authenticate();
        console.log("Connecté avec succès à:", process.env.DATABASE_URL);

        // Synchroniser les modèles (créer les tables si elles n'existent pas)
        console.log("Synchronisation des tables...");
        await sequelize.sync();

        console.log("Création des utilisateurs par défaut...");

        const usersToCreate = [
            { username: 'admin', password: 'password123', role: 'admin' },
            { username: 'cashier1', password: 'password123', role: 'cashier' },
            { username: 'kitchen', password: 'password123', role: 'kitchen' },
            { username: 'waiter1', password: 'password123', role: 'waiter' }
        ];

        for (const u of usersToCreate) {
            const existing = await User.findOne({ where: { username: u.username } });
            if (!existing) {
                const hashedPassword = await bcrypt.hash(u.password, 10);
                await User.create({
                    username: u.username,
                    password_hash: hashedPassword,
                    role: u.role
                });
                console.log(`✅ Utilisateur créé: ${u.username} (${u.role})`);
            } else {
                console.log(`⏩ Utilisateur existant ignoré: ${u.username}`);
            }
        }

        console.log("🎉 Terminé ! Vous pouvez maintenant vous connecter.");
        process.exit(0);
    } catch (error) {
        console.error("❌ Erreur lors du seeding:", error);
        process.exit(1);
    }
}

seedProd();

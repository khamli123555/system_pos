const { Category, Product, User, Sauce, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

const seedProducts = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        await sequelize.sync({ force: true }); // Clean slate schema sync


        // Clear existing data (optional, but good for clean slate dev)
        await Product.destroy({ where: {} });
        await Category.destroy({ where: {} });

        // 1. Create Categories
        const fastFood = await Category.create({ name: 'Fast Food', icon: 'sandwich', printer_location: 'Kitchen' });
        const grill = await Category.create({ name: 'Grill (Chwa)', icon: 'flame', printer_location: 'Grill' });
        const salads = await Category.create({ name: 'Salades', icon: 'leaf', printer_location: 'Kitchen' });
        const drinks = await Category.create({ name: 'Drinks', icon: 'cup-soda', printer_location: 'Bar' });
        const desserts = await Category.create({ name: 'Desserts', icon: 'cookie', printer_location: 'Kitchen' });

        // 2. Create Products
        const products = [
            { name: 'Tacos Poulet', price: 30.00, category_id: fastFood.id, image_url: 'https://img.cuisineaz.com/660x495/2019/04/17/i146583-tacos-poulet-curry.webp' },
            { name: 'Tacos Viande', price: 35.00, category_id: fastFood.id, image_url: 'https://www.ptitchef.com/imgupl/recipe/french-tacos--lg-457637p713643.webp' },
            { name: 'Tacos Mixte', price: 40.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1585238342427-6c0f74a98a4c?w=500&q=80' },
            { name: 'Burger Poulet', price: 30.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80' },
            { name: 'Burger Viande', price: 35.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80' },
            { name: 'Panini Poulet', price: 25.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&q=80' },
            { name: 'Panini Viande', price: 30.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=500&q=80' },
            { name: 'Sandwich Thon', price: 22.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1509722747041-619f382b7ca2?w=500&q=80' },
            { name: 'Frites Petite', price: 10.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1573080496987-a2213797c23a?w=500&q=80' },
            { name: 'Frites Grande', price: 15.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1573080496987-a2213797c23a?w=500&q=80' },
            { name: 'Nuggets (6 pcs)', price: 18.00, category_id: fastFood.id, image_url: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=500&q=80' },
            { name: 'Brochette Poulet', price: 18.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80' },
            { name: 'Brochette Viande', price: 22.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80' },
            { name: 'Kefta', price: 25.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1529692236671-f1f6e94d18f5?w=500&q=80' },
            { name: 'Poulet Chwa', price: 45.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500&q=80' },
            { name: 'Viande Chwa', price: 60.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1544025162-d7669d2eb05d?w=500&q=80' },
            { name: 'Mix Grill', price: 70.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80' },
            { name: 'Saucisse', price: 15.00, category_id: grill.id, image_url: 'https://images.unsplash.com/photo-1541048610222-63a2985333f2?w=500&q=80' },
            { name: 'Salade Marocaine', price: 12.00, category_id: salads.id, image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500&q=80' },
            { name: 'Salade César', price: 25.00, category_id: salads.id, image_url: 'https://images.unsplash.com/photo-1546793665-c74683c3f38d?w=500&q=80' },
            { name: 'Salade Thon', price: 20.00, category_id: salads.id, image_url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=500&q=80' },
            { name: 'Coca-Cola', price: 8.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80' },
            { name: 'Fanta', price: 8.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1624517452488-04869289c4ca?w=500&q=80' },
            { name: 'Sprite', price: 8.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1625772290748-39126ddd9f61?w=500&q=80' },
            { name: 'Eau Minérale', price: 5.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1548839134-2acae0f09cfe?w=500&q=80' },
            { name: 'Jus Orange', price: 10.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80' },
            { name: 'Thé', price: 5.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1544787210-222ebdf929e7?w=500&q=80' },
            { name: 'Café', price: 6.00, category_id: drinks.id, image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=500&q=80' },
            { name: 'Flan', price: 8.00, category_id: desserts.id, image_url: 'https://images.unsplash.com/photo-1528975604071-b4dc52a2d18c?w=500&q=80' },
            { name: 'Cake', price: 7.00, category_id: desserts.id, image_url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80' },
            { name: 'Glace', price: 10.00, category_id: desserts.id, image_url: 'https://images.unsplash.com/photo-1576506296288-553c4e5eef73?w=500&q=80' },
        ];

        for (const prod of products) {
            await Product.create(prod);
        }

        // 3. Create Users with Roles
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash('password123', salt);

        await User.destroy({ where: {} }); // Clear users

        await User.create({ username: 'admin', password_hash, role: 'admin' });
        await User.create({ username: 'waiter1', password_hash, role: 'waiter' });
        await User.create({ username: 'cashier1', password_hash, role: 'cashier' });
        await User.create({ username: 'kitchen1', password_hash, role: 'kitchen' });

        // Seed Sauces
        await Sauce.destroy({ where: {} });
        const defaultSauces = [
            { name: 'Sauce Algérienne', is_available: true },
            { name: 'Sauce Andalouse', is_available: true },
            { name: 'Sauce Samouraï', is_available: true },
            { name: 'Sauce Blanche', is_available: true },
            { name: 'Sauce Barbecue', is_available: true },
            { name: 'Harissa', is_available: true },
            { name: 'Mayonnaise', is_available: true },
            { name: 'Ketchup', is_available: true }
        ];
        for (const s of defaultSauces) {
            await Sauce.create(s);
        }

        console.log('✅ Menu, Users and Sauces seeded successfully!');
        console.log(`Created ${products.length} products, ${defaultSauces.length} sauces and 3 users.`);

    } catch (error) {
        console.error('Error seeding products:', error);
    } finally {
        await sequelize.close();
    }
};

seedProducts();

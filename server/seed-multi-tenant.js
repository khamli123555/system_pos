const { Restaurant, Category, Product, User, sequelize } = require('./models');
const bcrypt = require('bcryptjs');

const seedMultiTenant = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // DANGER: force: true drops all tables and recreates them
        await sequelize.sync({ force: true });
        console.log('Database synced. All tables recreated.');

        // 1. Create Restaurants
        const restoA = await Restaurant.create({ name: 'La Belle Époque (Resto A)' });
        const restoB = await Restaurant.create({ name: 'Le Petit Chef (Resto B)' });

        console.log(`Created Restaurants: ${restoA.name}, ${restoB.name}`);

        // 2. Create Users for Resto A
        const salt = await bcrypt.genSalt(10);
        const passHash = await bcrypt.hash('password123', salt);

        await User.create({ username: 'admin1', password_hash: passHash, role: 'admin', restaurant_id: restoA.id });
        await User.create({ username: 'waiter1', password_hash: passHash, role: 'waiter', restaurant_id: restoA.id });
        await User.create({ username: 'cashier1', password_hash: passHash, role: 'cashier', restaurant_id: restoA.id });
        await User.create({ username: 'kitchen1', password_hash: passHash, role: 'kitchen', restaurant_id: restoA.id });

        // 3. Create Users for Resto B
        await User.create({ username: 'admin2', password_hash: passHash, role: 'admin', restaurant_id: restoB.id });
        await User.create({ username: 'waiter2', password_hash: passHash, role: 'waiter', restaurant_id: restoB.id });
        await User.create({ username: 'cashier2', password_hash: passHash, role: 'cashier', restaurant_id: restoB.id });
        await User.create({ username: 'kitchen2', password_hash: passHash, role: 'kitchen', restaurant_id: restoB.id });

        // 4. Create Categories for Resto A
        const fastFoodA = await Category.create({ name: 'Fast Food A', icon: 'sandwich', printer_location: 'Kitchen', restaurant_id: restoA.id });
        const drinksA = await Category.create({ name: 'Drinks A', icon: 'cup-soda', printer_location: 'Bar', restaurant_id: restoA.id });

        // 5. Create Categories for Resto B
        const grillB = await Category.create({ name: 'Grill B', icon: 'flame', printer_location: 'Grill', restaurant_id: restoB.id });
        const saladsB = await Category.create({ name: 'Salads B', icon: 'leaf', printer_location: 'Kitchen', restaurant_id: restoB.id });

        // 6. Create Products for Resto A
        await Product.create({ name: 'Tacos Poulet A', price: 30.00, category_id: fastFoodA.id, restaurant_id: restoA.id, image_url: 'https://img.cuisineaz.com/660x495/2019/04/17/i146583-tacos-poulet-curry.webp' });
        await Product.create({ name: 'Coca-Cola A', price: 8.00, category_id: drinksA.id, restaurant_id: restoA.id, image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80' });

        // 7. Create Products for Resto B
        await Product.create({ name: 'Brochette Poulet B', price: 18.00, category_id: grillB.id, restaurant_id: restoB.id, image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=500&q=80' });
        await Product.create({ name: 'Salade César B', price: 25.00, category_id: saladsB.id, restaurant_id: restoB.id, image_url: 'https://images.unsplash.com/photo-1546793665-c74683c3f38d?w=500&q=80' });

        console.log('✅ Multi-tenant data seeded successfully!');

    } catch (error) {
        console.error('Error seeding multi-tenant data:', error);
    } finally {
        await sequelize.close();
    }
};

seedMultiTenant();

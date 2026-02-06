const { Order, OrderItem, Product, User, Payment, sequelize } = require('./models');

const seedOrders = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        // fetch users and products
        const users = await User.findAll();
        const products = await Product.findAll();

        if (users.length === 0 || products.length === 0) {
            console.log('No users or products found. Run seed_products.js first.');
            return;
        }

        console.log('Seeding 50 past orders...');

        const statuses = ['paid']; // mostly paid for reports
        const types = ['dine-in', 'takeaway'];
        const methods = ['cash', 'card'];

        for (let i = 0; i < 50; i++) {
            // Random Date in last 30 days
            const date = new Date();
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            date.setHours(Math.floor(Math.random() * 12) + 10); // 10am - 10pm

            // Random User (Waiter or Admin)
            const user = users[Math.floor(Math.random() * users.length)];

            // Create items first to calculate total
            const numItems = Math.floor(Math.random() * 4) + 1;
            let total = 0;
            const itemsData = [];

            for (let j = 0; j < numItems; j++) {
                const product = products[Math.floor(Math.random() * products.length)];
                const qty = Math.floor(Math.random() * 2) + 1;
                total += parseFloat(product.price) * qty;
                itemsData.push({ product, qty });
            }

            // Create Order
            const order = await Order.create({
                user_id: user.id,
                status: 'paid',
                total_amount: total,
                order_type: types[Math.floor(Math.random() * types.length)],
                payment_method: methods[Math.floor(Math.random() * methods.length)],
                table_number: Math.floor(Math.random() * 10) + 1,
                createdAt: date,
                updatedAt: date
            });

            // Create Items
            for (const item of itemsData) {
                await OrderItem.create({
                    order_id: order.id,
                    product_id: item.product.id,
                    quantity: item.qty,
                    price_at_time: item.product.price,
                    createdAt: date,
                    updatedAt: date
                });
            }

            // Create Payment
            await Payment.create({
                order_id: order.id,
                method: order.payment_method,
                amount: total,
                status: 'paid',
                createdAt: date,
                updatedAt: date
            });
        }

        console.log('✅ Created 50 fake orders for reports!');

    } catch (error) {
        console.error('Error seeding orders:', error);
    } finally {
        await sequelize.close();
    }
};

seedOrders();

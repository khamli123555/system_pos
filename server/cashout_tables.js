const { Order, Payment, CashierSession, User, sequelize } = require('./models');

async function run() {
    try {
        console.log("Cashing out Table 1 (Order #100) and Table 2 (Order #101) forcefully...");
        
        // Find the orders
        const orders = await Order.findAll({
            where: {
                id: [100, 101]
            }
        });

        if (orders.length === 0) {
            console.log("No orders found with IDs 100 or 101!");
            process.exit(0);
        }

        // Find a cashier or admin user to assign the session to
        const user = await User.findOne({
            where: {
                role: ['admin', 'cashier']
            }
        }) || await User.findOne();

        if (!user) {
            console.error("No cashier or admin user found in database to link cashier session!");
            process.exit(1);
        }

        console.log(`Using user '${user.username}' (ID: ${user.id}, Role: ${user.role}) for the cashier session.`);

        // Find or create an open cashier session
        let session = await CashierSession.findOne({
            where: {
                cashierId: user.id,
                status: 'open'
            }
        });

        if (!session) {
            console.log(`No open session found. Creating a new cashier session for ${user.username}...`);
            session = await CashierSession.create({
                cashierId: user.id,
                status: 'open',
                openingBalance: 100.00,
                totalSales: 0.00,
                cashSales: 0.00,
                cardSales: 0.00
            });
        }

        console.log(`Using Cashier Session #${session.id} (Status: ${session.status}).`);

        for (const order of orders) {
            if (order.status === 'PAID') {
                console.log(`Order #${order.id} (Table ${order.table_number}) is already PAID.`);
                continue;
            }

            const amount = parseFloat(order.total_amount);
            console.log(`Processing payment of ${amount} MAD for Order #${order.id} (Table ${order.table_number})...`);

            // Create Payment record
            const payment = await Payment.create({
                order_id: order.id,
                method: 'cash',
                amount: amount,
                status: 'paid',
                sessionId: session.id
            });

            // Update session sales totals
            session.totalSales = parseFloat(session.totalSales) + amount;
            session.cashSales = parseFloat(session.cashSales) + amount;

            // Update Order Status to PAID
            await order.update({ status: 'PAID' });
            console.log(`✔ Order #${order.id} successfully marked as PAID!`);
        }

        // Save cashier session changes
        await session.save();
        console.log(`✔ Cashier Session #${session.id} totals successfully updated to: Total Sales: ${session.totalSales} MAD | Cash Sales: ${session.cashSales} MAD.`);

    } catch (err) {
        console.error("Error executing payment:", err);
    } finally {
        process.exit(0);
    }
}

run();

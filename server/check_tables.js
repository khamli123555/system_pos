const { Order, OrderItem, Product } = require('./models');

async function run() {
    try {
        console.log("Checking active orders for Table 1 and Table 2...");
        const activeOrders = await Order.findAll({
            where: {
                table_number: ['1', '2'],
                status: ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'READY_FOR_PAYMENT']
            },
            include: [{
                model: OrderItem,
                include: [Product]
            }]
        });

        console.log(`Found ${activeOrders.length} active orders:`);
        activeOrders.forEach(order => {
            console.log(`- Order #${order.id} | Table ${order.table_number} | Status: ${order.status} | Total: ${order.total_amount} MAD`);
            order.OrderItems.forEach(item => {
                console.log(`  ↳ ${item.quantity}x ${item.Product?.name} (${item.price} MAD)`);
            });
        });
    } catch (err) {
        console.error("Error running query:", err);
    } finally {
        process.exit();
    }
}

run();

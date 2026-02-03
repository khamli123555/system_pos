const { Order, OrderItem, Product, Payment } = require('../models');

exports.createOrder = async (req, res) => {
    try {
        // items: [{ product_id, quantity, notes }]
        const { items, customer_name, table_number, order_type, notes } = req.body;
        const userId = req.user ? req.user.id : null;

        let totalAmount = 0;
        const orderItemsData = [];
        const kitchenTickets = {}; // { 'Kitchen': [items], 'Grill': [items] }

        for (const item of items) {
            const product = await Product.findByPk(item.product_id, {
                include: ['Category'] // Assuming the association is defined
            });

            if (!product) {
                return res.status(404).json({ message: `Product ${item.product_id} not found` });
            }

            const price = parseFloat(product.price);
            totalAmount += price * item.quantity;

            const itemData = {
                product_id: product.id,
                quantity: item.quantity,
                price_at_time: price,
                notes: item.notes
            };
            orderItemsData.push(itemData);

            // Routing Logic
            const printer = product.Category ? product.Category.printer_location : 'Default';
            if (printer) {
                if (!kitchenTickets[printer]) kitchenTickets[printer] = [];
                kitchenTickets[printer].push({
                    name: product.name,
                    quantity: item.quantity,
                    notes: item.notes
                });
            }
        }

        const order = await Order.create({
            user_id: userId,
            customer_name,
            table_number,
            total_amount: totalAmount,
            status: 'pending', // Sent to kitchen
            order_type: order_type || 'dine-in',
            notes
        });

        for (const itemData of orderItemsData) {
            await OrderItem.create({
                order_id: order.id,
                ...itemData
            });
        }

        // Simulated Printing
        console.log(`\n--- NEW ORDER #${order.id} [TABLE ${table_number}] ---`);
        for (const [printer, ticketItems] of Object.entries(kitchenTickets)) {
            console.log(`>>> PRINTING TO: ${printer} <<<`);
            ticketItems.forEach(i => console.log(` - ${i.quantity}x ${i.name} ${i.notes ? `[NOTE: ${i.notes}]` : ''}`));
        }
        console.log('--- END TICKET ---\n');

        const fullOrder = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, include: [Product] }]
        });

        res.status(201).json(fullOrder);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.findAll({
            include: [{
                model: OrderItem,
                include: [{
                    model: Product,
                    include: ['Category']
                }]
            }],
            order: [['createdAt', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getOrderById = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [OrderItem, Payment]
        });
        if (!order) return res.status(404).json({ message: 'Order not found' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateOrderStatus = async (req, res) => {
    try {
        const { status, payment_method } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        const updates = { status };
        if (payment_method) updates.payment_method = payment_method;

        await order.update(updates);
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.splitOrder = async (req, res) => {
    try {
        const { orderId, itemIds } = req.body; // itemIds: [ { id (OrderItem), quantity } ]
        const originalOrder = await Order.findByPk(orderId, { include: [OrderItem] });
        if (!originalOrder) return res.status(404).json({ message: 'Order not found' });

        // Create new order
        const newOrder = await Order.create({
            user_id: originalOrder.user_id,
            table_number: originalOrder.table_number,
            status: 'open',
            order_type: originalOrder.order_type,
            total_amount: 0
        });

        let movedAmount = 0;
        for (const splitItem of itemIds) {
            const item = await OrderItem.findByPk(splitItem.id);
            if (item && item.order_id === originalOrder.id) {
                const amount = parseFloat(item.price_at_time) * splitItem.quantity;

                if (splitItem.quantity >= item.quantity) {
                    // Move entire item
                    await item.update({ order_id: newOrder.id });
                } else {
                    // Split quantity
                    await OrderItem.create({
                        order_id: newOrder.id,
                        product_id: item.product_id,
                        quantity: splitItem.quantity,
                        price_at_time: item.price_at_time,
                        notes: item.notes
                    });
                    await item.update({ quantity: item.quantity - splitItem.quantity });
                }
                movedAmount += amount;
            }
        }

        // Update totals
        await originalOrder.update({ total_amount: parseFloat(originalOrder.total_amount) - movedAmount });
        await newOrder.update({ total_amount: movedAmount });

        res.json({ originalOrder, newOrder });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.mergeOrders = async (req, res) => {
    try {
        const { sourceOrderId, targetOrderId } = req.body;
        const source = await Order.findByPk(sourceOrderId, { include: [OrderItem] });
        const target = await Order.findByPk(targetOrderId);

        if (!source || !target) return res.status(404).json({ message: 'Order(s) not found' });

        for (const item of source.OrderItems) {
            await item.update({ order_id: target.id });
        }

        await target.update({ total_amount: parseFloat(target.total_amount) + parseFloat(source.total_amount) });
        await source.update({ status: 'cancelled', notes: `Mergé into #${target.id}` });

        res.json({ targetOrder: await Order.findByPk(target.id, { include: [OrderItem] }) });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

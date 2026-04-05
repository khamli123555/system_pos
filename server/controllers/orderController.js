const { Order, OrderItem, Product, Payment, Category } = require('../models');

exports.createOrder = async (req, res) => {
    try {
        // items: [{ product_id, quantity, notes }]
        const { items, customer_name, table_number, order_type, notes, payment_method, assignee_id } = req.body;

        let userId = req.user ? req.user.id : null;
        if (assignee_id && req.user && (req.user.role === 'cashier' || req.user.role === 'admin')) {
            userId = assignee_id;
        }

        let totalAmount = 0;
        const orderItemsData = [];
        const kitchenTickets = {}; // { 'Kitchen': [items], 'Grill': [items] }

        for (const item of items) {
            const product = await Product.findByPk(item.product_id, {
                include: [Category] // Use direct Model reference for safety
            });

            if (!product) {
                return res.status(404).json({ message: `Produit introuvable (ID: ${item.product_id})` });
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



        // Business Logic: The waiter can only click “Send to Kitchen” if the order contains at least one item.
        // Also: items array validation
        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cannot process order with no items.' });
        }

        const order = await Order.create({
            user_id: userId,
            customer_name,
            table_number,
            total_amount: totalAmount,
            status: req.body.status || 'CREATED', // Allow explicit status or default to CREATED
            order_type: order_type || 'dine-in',
            payment_method, // Save payment method if provided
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

        const io = req.app.get('io');
        if (io) {
            io.emit('new_order', fullOrder);
        }

        res.status(201).json(fullOrder);
    } catch (error) {
        console.error('CREATE ORDER ERROR:', error); // Detail log
        res.status(500).json({ message: 'Erreur serveur lors de la commande', error: error.message });
    }
};

exports.getAllOrders = async (req, res) => {
    try {
        const { userId } = req.query;
        const whereClause = {};

        if (userId) {
            whereClause.user_id = userId;
        }

        const orders = await Order.findAll({
            where: whereClause,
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

        const role = req.user ? req.user.role : null;

        // Permission Check: Waiters can only pay/close their own orders
        if (role === 'waiter') {
            if (order.user_id !== req.user.id) {
                return res.status(403).json({ message: 'Accès refusé : Vous ne pouvez modifier que vos propres commandes.' });
            }
            // "The waiter must NOT be allowed to request an invoice (Demander Facture) unless the order status is SERVED."
            if (status === 'READY_FOR_PAYMENT' && order.status !== 'SERVED') {
                return res.status(403).json({ message: 'Cannot request invoice before the order is served.' });
            }
        } else if (role === 'kitchen') {
            // "The kitchen can only access orders with status SENT_TO_KITCHEN or PREPARING."
            // "The kitchen can update status in this strict order: SENT_TO_KITCHEN → PREPARING → READY → SERVED."
            const validKitchenFlow = {
                'SENT_TO_KITCHEN': ['PREPARING'],
                'PREPARING': ['READY'],
                'READY': ['SERVED']
            };
            if (!validKitchenFlow[order.status] || !validKitchenFlow[order.status].includes(status)) {
                return res.status(403).json({ message: `Kitchen invalid transition from ${order.status} to ${status}` });
            }
        }

        const updates = { status };
        if (payment_method) updates.payment_method = payment_method;

        await order.update(updates);

        const updatedOrder = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, include: [Product] }]
        });
        const io = req.app.get('io');
        if (io) {
            io.emit('order_updated', updatedOrder);
        }

        res.json(updatedOrder);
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
            status: 'CREATED',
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
exports.getActiveOrderByTable = async (req, res) => {
    try {
        const { tableNumber } = req.params;
        const order = await Order.findOne({
            where: {
                table_number: tableNumber,
                status: ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'READY_FOR_PAYMENT']
            },
            include: [{ model: OrderItem, include: [Product] }]
        });
        if (!order) return res.status(404).json({ message: 'No active order' });
        res.json(order);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.addItemsToOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const { items } = req.body; // [{ product_id, quantity, notes }]
        const order = await Order.findByPk(id);

        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Business Logic: The waiter can add items at any time until payment is requested.
        if (req.user && req.user.role === 'waiter' && ['READY_FOR_PAYMENT', 'PAID', 'cancelled'].includes(order.status)) {
            return res.status(403).json({ message: 'Vous ne pouvez pas modifier une commande en cours de paiement ou clôturée.' });
        }

        let addedAmount = 0;
        const kitchenTickets = {};

        for (const item of items) {
            const product = await Product.findByPk(item.product_id, {
                include: ['Category']
            });
            if (!product) continue;

            const price = parseFloat(product.price);
            addedAmount += price * item.quantity;

            await OrderItem.create({
                order_id: order.id,
                product_id: product.id,
                quantity: item.quantity,
                price_at_time: price,
                notes: item.notes
            });

            // Ticket Logic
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

        await order.update({
            total_amount: parseFloat(order.total_amount) + addedAmount
        });

        // Printing
        console.log(`\n--- UPDATE ORDER #${order.id} [TABLE ${order.table_number}] ---`);
        for (const [printer, ticketItems] of Object.entries(kitchenTickets)) {
            console.log(`>>> PRINTING TO: ${printer} (ADDON) <<<`);
            ticketItems.forEach(i => console.log(` - ${i.quantity}x ${i.name} ${i.notes ? `[NOTE: ${i.notes}]` : ''}`));
        }
        console.log('--- END TICKET ---\n');

        const updatedOrder = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, include: [Product] }]
        });

        const io = req.app.get('io');
        if (io) {
            io.emit('order_updated', updatedOrder);
        }

        res.json(updatedOrder);

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getOccupiedTables = async (req, res) => {
    try {
        const orders = await Order.findAll({
            where: {
                status: ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'READY_FOR_PAYMENT'],
                table_number: { [require('sequelize').Op.ne]: null }
            },
            attributes: ['table_number']
        });

        // Extract unique table numbers
        const occupied = [...new Set(orders.map(o => o.table_number))];
        res.json(occupied);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.cancelOrder = async (req, res) => {
    try {
        const { id } = req.params;
        const order = await Order.findByPk(id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Permission Check: Waiters can only cancel their own orders
        if (req.user && req.user.role === 'waiter') {
            if (order.user_id !== req.user.id) {
                return res.status(403).json({ message: 'Accès refusé : Vous ne pouvez annuler que vos propres commandes.' });
            }
            if (['READY_FOR_PAYMENT', 'PAID'].includes(order.status)) {
                return res.status(403).json({ message: "Impossible d'annuler ou libérer une table dont le paiement est en cours ou terminé." });
            }
        }

        await order.update({ status: 'cancelled' });
        res.json({ message: 'Order cancelled', order });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

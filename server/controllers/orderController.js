const { Order, OrderItem, Product, Payment, Category, AuditLog, User, sequelize } = require('../models');

exports.createOrder = async (req, res) => {
    // Start database transaction for table occupation atomic locking (SELECT FOR UPDATE)
    const t = await sequelize.transaction();
    try {
        // items: [{ product_id, quantity, notes }]
        const { items, customer_name, table_number, order_type, notes, payment_method, assignee_id } = req.body;

        let userId = req.user ? req.user.id : null;
        if (assignee_id && req.user && (req.user.role === 'cashier' || req.user.role === 'admin')) {
            userId = assignee_id;
        }

        // Business Logic: items validation
        if (!items || items.length === 0) {
            await t.rollback();
            return res.status(400).json({ message: 'Cannot process order with no items.' });
        }

        // Double Occupation Check via SELECT FOR UPDATE (Locking check)
        if (order_type !== 'takeaway' && table_number) {
            const activeOrder = await Order.findOne({
                where: {
                    table_number: table_number.toString(),
                    status: ['CREATED', 'SENT_TO_KITCHEN', 'PREPARING', 'READY', 'SERVED', 'PARTIAL_PAYMENT', 'READY_FOR_PAYMENT']
                },
                include: [User],
                transaction: t,
                lock: t.LOCK.UPDATE
            });

            if (activeOrder) {
                await t.rollback();
                const waiterName = activeOrder.User ? activeOrder.User.username : 'un autre serveur';
                return res.status(409).json({
                    message: `La table ${table_number} vient d'être prise par ${waiterName}.`
                });
            }
        }

        let totalAmount = 0;
        const orderItemsData = [];
        const kitchenTickets = {}; // { 'Kitchen': [items], 'Grill': [items] }

        for (const item of items) {
            const product = await Product.findByPk(item.product_id, {
                include: [Category],
                transaction: t
            });

            if (!product) {
                await t.rollback();
                return res.status(404).json({ message: `Produit introuvable (ID: ${item.product_id})` });
            }

            // Real-time stock-out (86) availability check
            if (product.is_available === false) {
                await t.rollback();
                return res.status(400).json({
                    message: `L'article "${product.name}" est épuisé (86) et a été retiré.`,
                    unavailable_product_id: product.id
                });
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

        // Validate and force status if requester is a waiter
        let orderStatus = req.body.status || 'CREATED';
        if (req.user && req.user.role === 'waiter') {
            if (req.body.status && req.body.status !== 'SENT_TO_KITCHEN') {
                await t.rollback();
                return res.status(400).json({ message: 'Les serveurs ne peuvent créer des commandes qu\'avec le statut SENT_TO_KITCHEN.' });
            }
            orderStatus = 'SENT_TO_KITCHEN';
        }

        const order = await Order.create({
            user_id: userId,
            customer_name,
            table_number: order_type === 'takeaway' ? null : (table_number ? table_number.toString() : null),
            total_amount: totalAmount,
            status: orderStatus,
            order_type: order_type || 'dine-in',
            payment_method,
            notes
        }, { transaction: t });

        // Atomically generate ticket number YYYY-XXXX based on the unique order.id
        const currentYear = new Date().getFullYear();
        const formattedId = order.id.toString().padStart(4, '0');
        const ticketNumber = `${currentYear}-${formattedId}`;
        await order.update({ ticket_number: ticketNumber }, { transaction: t });

        for (const itemData of orderItemsData) {
            await OrderItem.create({
                order_id: order.id,
                ...itemData
            }, { transaction: t });
        }

        // Log action in AuditLog
        await AuditLog.create({
            action: 'CREATE_ORDER',
            user_id: req.user ? req.user.id : null,
            order_id: order.id,
            details: `Commande créée pour ${order_type === 'takeaway' ? 'A Emporter' : `Table ${table_number}`} (Statut: ${orderStatus}, Total: ${totalAmount} MAD)`
        }, { transaction: t });

        await t.commit();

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
<<<<<<< HEAD
        if (io) {
            io.emit('new_order', fullOrder);
        }
=======
        if (io) io.emit('order:created', fullOrder);
>>>>>>> fec5016

        res.status(201).json(fullOrder);
    } catch (error) {
        await t.rollback();
        console.error('CREATE ORDER ERROR:', error);
        res.status(500).json({ message: 'Erreur serveur lors de la commande', error: error.message });
    }
};


exports.getAllOrders = async (req, res) => {
    try {
        const { userId } = req.query;
        const whereClause = {};

        // Security check: Waiters can only access their own orders
        if (req.user && req.user.role && req.user.role.toLowerCase() === 'waiter') {
            whereClause.user_id = req.user.id;
        } else if (userId) {
            whereClause.user_id = userId;
        }

        const orders = await Order.findAll({
            where: whereClause,
            include: [{
                model: OrderItem,
                include: [{
                    model: Product,
                    include: [Category]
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
        const { status, payment_method, updatedAt } = req.body;
        const order = await Order.findByPk(req.params.id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Optimistic Locking validation
        if (updatedAt) {
            const clientTime = new Date(updatedAt).getTime();
            const serverTime = new Date(order.updatedAt).getTime();
            // Allow 1 second tolerance for timezone/parsing variations
            if (Math.abs(serverTime - clientTime) > 1000) {
                return res.status(409).json({
                    message: 'Conflit de modification : Cette commande a été mise à jour par un autre utilisateur. Veuillez rafraîchir.'
                });
            }
        }

        const role = req.user ? req.user.role : null;

        // Strict State Machine Flow
        const validTransitions = {
            'CREATED': ['SENT_TO_KITCHEN', 'cancelled'],
            'SENT_TO_KITCHEN': ['PREPARING', 'cancelled'],
            'PREPARING': ['READY'],
            'READY': ['SERVED', 'READY_FOR_PAYMENT'],
            'SERVED': ['READY_FOR_PAYMENT', 'PARTIAL_PAYMENT', 'PAID'],
            'READY_FOR_PAYMENT': ['PAID', 'PARTIAL_PAYMENT'],
            'PARTIAL_PAYMENT': ['PAID'],
            'PAID': [],
            'cancelled': []
        };

        if (status && status !== order.status) {
            const allowed = validTransitions[order.status] || [];
            if (!allowed.includes(status)) {
                return res.status(400).json({
                    message: `Transition de statut invalide de "${order.status}" vers "${status}".`
                });
            }
        }

        // Permission Check: Waiters can only pay/close their own orders
        if (role === 'waiter') {
            if (order.user_id !== req.user.id) {
                return res.status(403).json({ message: 'Accès refusé : Vous ne pouvez modifier que vos propres commandes.' });
            }
            // The waiter must NOT be allowed to request an invoice (Demander Facture) unless the order status is SERVED.
            if (status === 'READY_FOR_PAYMENT' && order.status !== 'SERVED') {
                return res.status(403).json({ message: 'Cannot request invoice before the order is served.' });
            }
        } else if (role === 'kitchen') {
            // Kitchen specific permission flows
            const validKitchenFlow = {
                'SENT_TO_KITCHEN': ['PREPARING'],
                'PREPARING': ['READY'],
                'READY': ['SERVED']
            };
            if (status && status !== order.status) {
                if (!validKitchenFlow[order.status] || !validKitchenFlow[order.status].includes(status)) {
                    return res.status(403).json({ message: `Kitchen invalid transition from ${order.status} to ${status}` });
                }
            }
        }

        const oldStatus = order.status;
        const updates = {};
        if (status) updates.status = status;
        if (payment_method) updates.payment_method = payment_method;

        await order.update(updates);

<<<<<<< HEAD
        const updatedOrder = await Order.findByPk(order.id, {
            include: [{ model: OrderItem, include: [Product] }]
        });
        const io = req.app.get('io');
        if (io) {
            io.emit('order_updated', updatedOrder);
        }

        res.json(updatedOrder);
=======
        // Audit Log entry
        await AuditLog.create({
            action: 'UPDATE_STATUS',
            user_id: req.user ? req.user.id : null,
            order_id: order.id,
            details: `Statut mis à jour de "${oldStatus}" à "${status || oldStatus}"`
        });

        const io = req.app.get('io');
        if (io) io.emit('order:updated', order);

        res.json(order);
>>>>>>> fec5016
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
        const io = req.app.get('io');
        if (io) io.emit('order:updated', order);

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

            // Product availability validation (86)
            if (product.is_available === false) {
                return res.status(400).json({
                    message: `L'article "${product.name}" est épuisé (86) et ne peut pas être ajouté.`,
                    unavailable_product_id: product.id
                });
            }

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

        // Audit Log entry
        await AuditLog.create({
            action: 'MODIFY_ORDERS',
            user_id: req.user ? req.user.id : null,
            order_id: order.id,
            details: `Articles ajoutés à la commande (Montant ajouté : ${addedAmount} MAD)`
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

        // Audit Log entry
        await AuditLog.create({
            action: 'CANCEL_ORDER',
            user_id: req.user ? req.user.id : null,
            order_id: order.id,
            details: `Commande annulée par l'utilisateur.`
        });

        res.json({ message: 'Order cancelled', order });

    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const net = require('net');

exports.printOrderReceipt = async (req, res) => {
    try {
        const order = await Order.findByPk(req.params.id, {
            include: [{
                model: OrderItem,
                include: [Product]
            }, User]
        });

        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Format thermal ticket ESC/POS text
        let ticket = '';
        ticket += '\x1b\x40'; // Initialize printer
        ticket += '\x1b\x61\x01'; // Centered text
        ticket += '*** RESTO TETOUAN ***\n';
        ticket += '---------------------------\n';
        ticket += `COMMANDE #${order.id}\n`;
        ticket += `Table: ${order.table_number || 'A Emporter'}\n`;
        ticket += `Date: ${new Date(order.createdAt).toLocaleString()}\n`;
        ticket += `Serveur: ${order.User?.username || 'Serveur'}\n`;
        ticket += '---------------------------\n';
        ticket += '\x1b\x61\x00'; // Left aligned text

        order.OrderItems?.forEach(item => {
            ticket += `${item.quantity}x ${item.Product?.name || 'Produit'}\n`;
            if (item.notes) {
                ticket += `  ↳ ${item.notes}\n`;
            }
            ticket += `      ${(item.quantity * parseFloat(item.price_at_time || item.price || 0)).toFixed(2)} MAD\n`;
        });

        ticket += '---------------------------\n';
        ticket += '\x1b\x61\x02'; // Right aligned text
        ticket += `TOTAL: ${parseFloat(order.total_amount).toFixed(2)} MAD\n`;
        ticket += '\x1b\x61\x01'; // Centered text
        ticket += 'Merci pour votre visite !\n\n\n\n\x1d\x56\x01'; // Cut paper

        // Attempt TCP connection to print to local thermal kitchen printer
        const PRINTER_IP = process.env.KITCHEN_PRINTER_IP || '192.168.1.200';
        
        const client = new net.Socket();
        client.setTimeout(2000); // 2s timeout

        client.connect(9100, PRINTER_IP, () => {
            client.write(ticket);
            client.end();
            console.log(`[Printer] Ticket printed successfully for Order #${order.id} on ${PRINTER_IP}`);
        });

        client.on('error', (err) => {
            console.log(`[Printer] Physical printer not online at ${PRINTER_IP} (Simulated output):`);
            console.log(ticket);
            client.destroy();
        });

        client.on('timeout', () => {
            console.log(`[Printer] Timeout connecting to printer at ${PRINTER_IP} (Simulated output):`);
            console.log(ticket);
            client.destroy();
        });

        res.json({ message: 'Printing triggered successfully', simulated: true, ticket });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.transferTable = async (req, res) => {
    try {
        const { id } = req.params;
        const { new_table_number } = req.body;
        
        const order = await Order.findByPk(id);
        if (!order) return res.status(404).json({ message: 'Order not found' });
        
        // Statut PREPARING → bloquer le transfert, afficher message d'erreur
        if (order.status === 'PREPARING') {
            return res.status(400).json({ message: 'Impossible de transférer : Commande en cours de préparation en cuisine.' });
        }
        
        if (['PAID', 'cancelled'].includes(order.status)) {
            return res.status(400).json({ message: 'Impossible de transférer une commande clôturée.' });
        }

        const oldTable = order.table_number;
        await order.update({ table_number: new_table_number ? new_table_number.toString() : null });

        // Audit Log entry
        await AuditLog.create({
            action: 'TRANSFER_TABLE',
            user_id: req.user ? req.user.id : null,
            order_id: order.id,
            details: `Table modifiée : ${oldTable || 'Emporter'} → ${new_table_number || 'Emporter'}`
        });

        res.json({ message: 'Table transférée avec succès', order });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};


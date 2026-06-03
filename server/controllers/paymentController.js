const { Payment, Order, CashierSession, AuditLog } = require('../models');

exports.processPayment = async (req, res) => {
    try {
        const { order_id, method, amount, payment_idempotency_key } = req.body;
        const userId = req.user.id;

        const order = await Order.findByPk(order_id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Double payment check
        if (order.status === 'PAID') {
            return res.status(409).json({ message: 'La commande a déjà été entièrement réglée.' });
        }

        // Idempotency Key check
        if (payment_idempotency_key) {
            const existingPayment = await Payment.findOne({ where: { payment_idempotency_key } });
            if (existingPayment) {
                // Return existing payment silently to prevent double charge
                return res.status(200).json(existingPayment);
            }
        }

        const isWaiter = req.user && req.user.role === 'waiter';

        // Enforce business logic for Cashier: Check if order is READY_FOR_PAYMENT/SERVED/PARTIAL_PAYMENT
        if (req.user && req.user.role === 'cashier' && !['READY_FOR_PAYMENT', 'PARTIAL_PAYMENT', 'SERVED'].includes(order.status)) {
            return res.status(403).json({ message: 'Order not ready for payment.' });
        }

        // Waiter authorization check: can only pay their own orders
        if (isWaiter && order.user_id !== userId) {
            return res.status(403).json({ message: 'Accès refusé : Vous ne pouvez encaisser que vos propres commandes.' });
        }

        let sessionId = null;
        if (!isWaiter) {
            // Require an open cashier session for non-waiter users (Cashiers / Admins)
            const session = await CashierSession.findOne({
                where: {
                    cashierId: userId,
                    status: 'open'
                }
            });

            if (!session) {
                return res.status(403).json({ message: 'Open a cashier session before processing payments.' });
            }
            sessionId = session.id;

            // Update session totals
            const numAmount = parseFloat(amount);
            session.totalSales = parseFloat(session.totalSales) + numAmount;
            if (method === 'cash') session.cashSales = parseFloat(session.cashSales) + numAmount;
            if (method === 'card') session.cardSales = parseFloat(session.cardSales) + numAmount;
            await session.save();
        }

        // Split billing calculation: sum of all past paid payments + this payment
        const pastPayments = await Payment.findAll({
            where: { order_id, status: 'paid' }
        });
        const totalPaidSoFar = pastPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);
        const totalWithThisPayment = totalPaidSoFar + parseFloat(amount);
        const orderTotal = parseFloat(order.total_amount);

        const payment = await Payment.create({
            order_id,
            method,
            amount,
            status: 'paid',
            sessionId: sessionId,
            payment_idempotency_key
        });

        // Determine next status based on total paid amount
        let nextStatus = 'PAID';
        if (totalWithThisPayment < orderTotal - 0.05) { // Allow 5 cents margin for rounding
            nextStatus = 'PARTIAL_PAYMENT';
        }

        await order.update({ status: nextStatus });

        // Audit Log entry
        await AuditLog.create({
            action: 'PROCESS_PAYMENT',
            user_id: userId,
            order_id: order.id,
            details: `Règlement enregistré par ${method} : ${amount} MAD (Statut commande : ${nextStatus}, Total payé : ${totalWithThisPayment} / ${orderTotal} MAD)`
        });

        res.status(201).json(payment);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.findAll({
            include: [Order],
            order: [['createdAt', 'DESC']]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};


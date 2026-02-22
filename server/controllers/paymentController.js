const { Payment, Order, CashierSession } = require('../models');

exports.processPayment = async (req, res) => {
    try {
        const { order_id, method, amount } = req.body;
        const userId = req.user.id;

        const order = await Order.findByPk(order_id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // Enforce business logic for Cashier: Check if order is READY_FOR_PAYMENT
        if (req.user && req.user.role === 'cashier' && order.status !== 'READY_FOR_PAYMENT') {
            return res.status(403).json({ message: 'Order not ready for payment.' });
        }

        // Require an open cashier session
        const session = await CashierSession.findOne({
            where: {
                cashierId: userId,
                status: 'open'
            }
        });

        if (!session) {
            return res.status(403).json({ message: 'Open a cashier session before processing payments.' });
        }

        const payment = await Payment.create({
            order_id,
            method,
            amount,
            status: 'paid',
            sessionId: session.id // Link to session
        });

        // Update session totals
        const numAmount = parseFloat(amount);
        session.totalSales = parseFloat(session.totalSales) + numAmount;
        if (method === 'cash') session.cashSales = parseFloat(session.cashSales) + numAmount;
        if (method === 'card') session.cardSales = parseFloat(session.cardSales) + numAmount;
        await session.save();

        // Update order status
        await order.update({ status: 'paid' });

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

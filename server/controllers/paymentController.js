const { Payment, Order } = require('../models');

exports.processPayment = async (req, res) => {
    try {
        const { order_id, method, amount } = req.body;

        const order = await Order.findByPk(order_id);
        if (!order) return res.status(404).json({ message: 'Order not found' });

        // In a real app, integrate with Stripe or similar here.
        // For now, we mock the success.

        // Check if amount matches order total? (Optional partial payment logic)
        // Assuming full payment for simplicity.

        const payment = await Payment.create({
            order_id,
            method,
            amount,
            status: 'paid'
        });

        // Update order status
        await order.update({ status: 'completed' });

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

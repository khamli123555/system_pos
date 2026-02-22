const CashierSession = require('../models/CashierSession');
const Payment = require('../models/Payment');
const { Op } = require('sequelize');

exports.openSession = async (req, res) => {
    try {
        const userId = req.user.id;
        const { startingCash } = req.body;

        // Check if there is already an open session
        const existingSession = await CashierSession.findOne({
            where: {
                cashierId: userId,
                status: 'open'
            }
        });

        if (existingSession) {
            return res.status(400).json({ message: 'A session is already open for this user.', session: existingSession });
        }

        const session = await CashierSession.create({
            cashierId: userId,
            startingCash: startingCash || 0
        });

        res.status(201).json({ message: 'Session opened successfully.', session });
    } catch (error) {
        console.error('Error opening session:', error);
        res.status(500).json({ message: 'Error opening session', error: error.message });
    }
};

exports.getCurrentSession = async (req, res) => {
    try {
        const userId = req.user.id;

        const session = await CashierSession.findOne({
            where: {
                cashierId: userId,
                status: 'open'
            }
        });

        if (!session) {
            return res.status(404).json({ message: 'No open session found.' });
        }

        // Calculate detailed stats dynamically from Payments
        const payments = await Payment.findAll({
            where: { sessionId: session.id }
        });

        let cashSales = 0;
        let cardSales = 0;
        let refundedAmount = 0;

        payments.forEach(p => {
            const amt = parseFloat(p.amount);
            if (p.status === 'refunded') {
                refundedAmount += amt;
            } else if (p.status === 'paid') {
                if (p.method === 'cash') cashSales += amt;
                else cardSales += amt; // card or mobile
            }
        });

        const totalSales = cashSales + cardSales;

        // Update session tracking totals just in case
        session.cashSales = cashSales;
        session.cardSales = cardSales;
        session.totalSales = totalSales;
        await session.save();

        res.json({
            session: {
                ...session.toJSON(),
                refundedAmount
            }
        });
    } catch (error) {
        console.error('Error fetching current session:', error);
        res.status(500).json({ message: 'Error fetching session.', error: error.message });
    }
};

exports.closeSession = async (req, res) => {
    try {
        const userId = req.user.id;
        const { actualClosingCash } = req.body;

        const session = await CashierSession.findOne({
            where: {
                cashierId: userId,
                status: 'open'
            }
        });

        if (!session) {
            return res.status(404).json({ message: 'No open session found to close.' });
        }

        // Finalize totals again just before closing
        const payments = await Payment.findAll({
            where: { sessionId: session.id, status: 'paid' }
        });
        let fCash = 0, fCard = 0;
        payments.forEach(p => {
            const amt = parseFloat(p.amount);
            if (p.method === 'cash') fCash += amt;
            else fCard += amt;
        });

        session.cashSales = fCash;
        session.cardSales = fCard;
        session.totalSales = fCash + fCard;

        // Calculate expected closing cash (starting cash + cash sales - refunds could be added here if refunds are given in cash)
        const expectedClosingCash = parseFloat(session.startingCash) + fCash;

        session.status = 'closed';
        session.endTime = new Date();
        session.expectedClosingCash = expectedClosingCash;
        session.actualClosingCash = actualClosingCash !== undefined ? actualClosingCash : expectedClosingCash; // Fallback if they don't count

        await session.save();

        res.json({ message: 'Session closed successfully.', session });
    } catch (error) {
        console.error('Error closing session:', error);
        res.status(500).json({ message: 'Error closing session', error: error.message });
    }
};

exports.getSessionHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const sessions = await CashierSession.findAll({
            where: { cashierId: userId },
            order: [['startTime', 'DESC']],
            limit: 20
        });

        res.json({ sessions });
    } catch (error) {
        console.error('Error fetching session history:', error);
        res.status(500).json({ message: 'Error fetching session history.', error: error.message });
    }
};

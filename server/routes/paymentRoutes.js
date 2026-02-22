const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken, hasPermission } = require('../middleware/authMiddleware');
const { PERMISSIONS } = require('../config/roles');

router.post('/', verifyToken, hasPermission(PERMISSIONS.PROCESS_PAYMENTS), paymentController.processPayment);
// Anyone authorized might need to get payments depending on context, or we restrict it to view_global_reports / manage_own_session.
// For now, let's keep get / open, or restrict if necessary. Let's restrict it to someone who can process OR view reports.
router.get('/', verifyToken, hasPermission(PERMISSIONS.VIEW_GLOBAL_REPORTS), paymentController.getPayments);

module.exports = router;

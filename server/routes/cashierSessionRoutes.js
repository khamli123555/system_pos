const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/cashierSessionController');
const { verifyToken, hasPermission } = require('../middleware/authMiddleware');
const { PERMISSIONS } = require('../config/roles');

// All these routes require a user who can manage their own session (e.g. Cashier)
router.use(verifyToken);
router.use(hasPermission(PERMISSIONS.MANAGE_OWN_SESSION));

router.post('/open', sessionController.openSession);
router.post('/close', sessionController.closeSession);
router.get('/current', sessionController.getCurrentSession);
router.get('/history', sessionController.getSessionHistory);

module.exports = router;

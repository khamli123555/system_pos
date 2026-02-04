const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/', verifyToken, orderController.createOrder); // Open to staff
router.get('/', verifyToken, orderController.getAllOrders);
router.get('/:id', verifyToken, orderController.getOrderById);
router.put('/:id/status', verifyToken, orderController.updateOrderStatus);
router.post('/split', verifyToken, orderController.splitOrder);
router.post('/merge', verifyToken, orderController.mergeOrders);
router.get('/tables/occupied', verifyToken, orderController.getOccupiedTables);
router.get('/table/:tableNumber/active', verifyToken, orderController.getActiveOrderByTable);
router.post('/:id/items', verifyToken, orderController.addItemsToOrder);
router.put('/:id/cancel', verifyToken, orderController.cancelOrder);

module.exports = router;

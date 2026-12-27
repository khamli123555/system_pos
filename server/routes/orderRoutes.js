const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, hasPermission } = require('../middleware/authMiddleware');
const { PERMISSIONS } = require('../config/roles');

router.post('/', verifyToken, hasPermission(PERMISSIONS.CREATE_ORDERS), orderController.createOrder); // Admin cannot do this anymore
router.post('/public', orderController.createOrder); // Open route for QR scanner menus
router.get('/', verifyToken, orderController.getAllOrders); // Open
router.get('/:id', verifyToken, orderController.getOrderById); // Open
router.put('/:id/status', verifyToken, hasPermission(PERMISSIONS.UPDATE_ORDER_STATUS), orderController.updateOrderStatus);
router.post('/split', verifyToken, hasPermission(PERMISSIONS.MODIFY_ORDERS), orderController.splitOrder);
router.post('/merge', verifyToken, hasPermission(PERMISSIONS.MODIFY_ORDERS), orderController.mergeOrders);
router.get('/tables/occupied', verifyToken, hasPermission(PERMISSIONS.VIEW_TABLES), orderController.getOccupiedTables);
router.get('/table/:tableNumber/active', verifyToken, hasPermission(PERMISSIONS.VIEW_TABLES), orderController.getActiveOrderByTable);
router.post('/:id/items', verifyToken, hasPermission(PERMISSIONS.MODIFY_ORDERS), orderController.addItemsToOrder);
router.put('/:id/cancel', verifyToken, hasPermission(PERMISSIONS.MODIFY_ORDERS), orderController.cancelOrder);
router.put('/:id/transfer', verifyToken, hasPermission(PERMISSIONS.MODIFY_ORDERS), orderController.transferTable);
router.post('/:id/print', verifyToken, orderController.printOrderReceipt);


module.exports = router;

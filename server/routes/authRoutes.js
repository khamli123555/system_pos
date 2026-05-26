const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/register', verifyToken, isAdmin, authController.register); // Only admin can register new users? Or maybe public first time? Let's protect it
router.post('/login', authController.login);
router.post('/verify-admin', authController.verifyAdmin);
router.get('/waiters', verifyToken, authController.getWaiters);
router.get('/me', verifyToken, authController.getMe);

// User Management Routes (Admin Only)
router.get('/users', verifyToken, isAdmin, authController.getAllUsers);
router.put('/users/:id', verifyToken, isAdmin, authController.updateUser);
router.delete('/users/:id', verifyToken, isAdmin, authController.deleteUser);

module.exports = router;

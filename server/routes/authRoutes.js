const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin, requireRole } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 mins
    max: 10,
    message: { message: 'Too many login attempts from this IP, please try again after 15 minutes.' }
});

router.post('/register', verifyToken, isAdmin, authController.register); // Only admin can register new users? Or maybe public first time? Let's protect it
router.post('/login', loginLimiter, authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/verify-admin', loginLimiter, authController.verifyAdmin);
router.get('/waiters', verifyToken, authController.getWaiters);
router.get('/me', verifyToken, authController.getMe);

// User Management Routes (Admin Only)
router.get('/users', verifyToken, requireRole('admin'), authController.getAllUsers);
router.put('/users/:id', verifyToken, requireRole('admin'), authController.updateUser);
router.delete('/users/:id', verifyToken, requireRole('admin'), authController.deleteUser);

module.exports = router;

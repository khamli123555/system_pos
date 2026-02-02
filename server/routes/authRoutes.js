const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/register', verifyToken, isAdmin, authController.register); // Only admin can register new users? Or maybe public first time? Let's protect it
router.post('/login', authController.login);

module.exports = router;

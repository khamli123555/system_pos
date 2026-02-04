const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

// Categories
router.get('/categories', menuController.getAllCategories); // Public
router.post('/categories', verifyToken, isAdmin, menuController.createCategory);
router.put('/categories/:id', verifyToken, isAdmin, menuController.updateCategory);
router.delete('/categories/:id', verifyToken, isAdmin, menuController.deleteCategory);

// Products
router.get('/products', menuController.getAllProducts); // Public
const upload = require('../middleware/uploadMiddleware');
router.post('/products', verifyToken, isAdmin, upload.single('image'), menuController.createProduct);
router.put('/products/:id', verifyToken, isAdmin, upload.single('image'), menuController.updateProduct);
router.delete('/products/:id', verifyToken, isAdmin, menuController.deleteProduct);

module.exports = router;

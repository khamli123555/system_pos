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

// Sauces
router.get('/sauces', menuController.getAllSauces); // Public
router.post('/sauces', verifyToken, isAdmin, menuController.createSauce);
router.put('/sauces/:id', verifyToken, isAdmin, menuController.updateSauce);
router.delete('/sauces/:id', verifyToken, isAdmin, menuController.deleteSauce);

module.exports = router;

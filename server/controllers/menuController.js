const { Category, Product, Sauce } = require('../models');

// Categories
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, icon } = req.body;
        const category = await Category.create({ name, icon });
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, icon } = req.body;
        const category = await Category.findByPk(id);
        if (!category) return res.status(404).json({ message: 'Category not found' });

        await category.update({ name, icon });
        res.json(category);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const category = await Category.findByPk(id);
        if (!category) return res.status(404).json({ message: 'Category not found' });

        await category.destroy();
        res.json({ message: 'Category deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Products
exports.getAllProducts = async (req, res) => {
    try {
        const { category_id } = req.query;
        const where = {};
        if (category_id) where.category_id = category_id;

        const products = await Product.findAll({ where });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.createProduct = async (req, res) => {
    try {
        const { name, price, category_id } = req.body;
        let image_url = req.body.image_url;

        if (req.file) {
            image_url = `/uploads/${req.file.filename}`;
        }

        const product = await Product.create({
            name,
            price,
            category_id,
            image_url
        });
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        const updates = { ...req.body };
        if (req.file) {
            updates.image_url = `/uploads/${req.file.filename}`;
        }

        await product.update(updates);
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByPk(id);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        await product.destroy();
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// Sauces
exports.getAllSauces = async (req, res) => {
    try {
        const sauces = await Sauce.findAll({ order: [['id', 'ASC']] });
        res.json(sauces);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.createSauce = async (req, res) => {
    try {
        const { name, is_available } = req.body;
        const sauce = await Sauce.create({ name, is_available });
        res.status(201).json(sauce);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateSauce = async (req, res) => {
    try {
        const { id } = req.params;
        const sauce = await Sauce.findByPk(id);
        if (!sauce) return res.status(404).json({ message: 'Sauce not found' });

        await sauce.update(req.body);
        res.json(sauce);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteSauce = async (req, res) => {
    try {
        const { id } = req.params;
        const sauce = await Sauce.findByPk(id);
        if (!sauce) return res.status(404).json({ message: 'Sauce not found' });

        await sauce.destroy();
        res.json({ message: 'Sauce deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

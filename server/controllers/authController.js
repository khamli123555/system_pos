const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Restaurant } = require('../models');

exports.register = async (req, res) => {
    try {
        const { username, password, role, restaurant_id } = req.body;

        if (!restaurant_id) {
            return res.status(400).json({ message: 'Restaurant ID is required' });
        }

        const existingUser = await User.findOne({ where: { username, restaurant_id } });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists in this restaurant' });
        }

        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            password_hash,
            role: role || 'staff',
            restaurant_id
        });

        res.status(201).json({ message: 'User created successfully', user: { id: newUser.id, username: newUser.username, role: newUser.role, restaurant_id: newUser.restaurant_id } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password, restaurant_id } = req.body;

        if (!restaurant_id) {
            return res.status(400).json({ message: 'Restaurant selection is required to login' });
        }

        const user = await User.findOne({ where: { username, restaurant_id } });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials or user not found in this restaurant' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: user.id, username: user.username, role: user.role, restaurant_id: user.restaurant_id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({ token, user: { id: user.id, username: user.username, role: user.role, restaurant_id: user.restaurant_id } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            attributes: ['id', 'username', 'role', 'createdAt']
        });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.getWaiters = async (req, res) => {
    try {
        const waiters = await User.findAll({
            where: { role: 'waiter' },
            attributes: ['id', 'username']
        });
        res.json(waiters);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, role, password } = req.body;
        const user = await User.findByPk(id);

        if (!user) return res.status(404).json({ message: 'User not found' });

        const updates = { username, role };
        if (password) {
            const salt = await bcrypt.genSalt(10);
            updates.password_hash = await bcrypt.hash(password, salt);
        }

        await user.update(updates);
        res.json({ message: 'User updated', user: { id: user.id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findByPk(id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        await user.destroy();
        res.json({ message: 'User deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.verifyAdmin = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ where: { username } });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        if (user.role !== 'admin') {
            return res.status(403).json({ message: 'User is not an admin' });
        }

        res.json({ success: true, message: 'Authorized' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

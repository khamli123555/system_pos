const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, AuditLog } = require('../models');
const { generateTokens, setRefreshTokenCookie } = require('../middleware/generateTokens');

const validatePasswordStrength = (password) => {
    const regex = /^(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/;
    return regex.test(password);
};

exports.register = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        if (!validatePasswordStrength(password)) {
            return res.status(400).json({ message: 'Password must be at least 8 characters long, contain 1 uppercase letter and 1 number' });
        }

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({ message: 'Username already exists' });
        }

        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            password_hash,
            role: role || 'staff'
        });
        
        await AuditLog.create({
            userId: req.user ? req.user.id : null,
            action: 'CREATE_USER',
            entity: 'User',
            entityId: newUser.id,
            ipAddress: req.ip
        });

        res.status(201).json({ message: 'User created successfully', user: { id: newUser.id, username: newUser.username, role: newUser.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        const user = await User.findOne({ where: { username } });
        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials or user not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const { accessToken, refreshToken } = generateTokens(user);
        setRefreshTokenCookie(res, refreshToken);

        res.json({ token: accessToken, user: { id: user.id, username: user.username, role: user.role } });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

exports.refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies?.refreshToken || req.body.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({ message: 'No refresh token provided' });
        }

        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || (process.env.JWT_SECRET + '_refresh'));
        const user = await User.findByPk(decoded.id);

        if (!user) {
            return res.status(401).json({ message: 'Invalid refresh token' });
        }

        const tokens = generateTokens(user);
        setRefreshTokenCookie(res, tokens.refreshToken);

        res.json({ token: tokens.accessToken });
    } catch (error) {
        res.status(403).json({ message: 'Invalid or expired refresh token' });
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
            if (!validatePasswordStrength(password)) {
                return res.status(400).json({ message: 'Password must be at least 8 characters long, contain 1 uppercase letter and 1 number' });
            }
            const salt = await bcrypt.genSalt(12);
            updates.password_hash = await bcrypt.hash(password, salt);
        }

        await user.update(updates);
        
        await AuditLog.create({
            userId: req.user.id,
            action: 'UPDATE_USER',
            entity: 'User',
            entityId: user.id,
            ipAddress: req.ip
        });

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
        
        await AuditLog.create({
            userId: req.user.id,
            action: 'DELETE_USER',
            entity: 'User',
            entityId: id,
            ipAddress: req.ip
        });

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

exports.getMe = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ['id', 'username', 'role', 'active']
        });
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

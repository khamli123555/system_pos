const jwt = require('jsonwebtoken');
const { ROLE_PERMISSIONS } = require('../config/roles');

exports.verifyToken = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // Should contain `.role`
        next();
    } catch (error) {
        res.status(401).json({ message: 'Invalid or expired token.' });
    }
};

exports.requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ message: 'Access denied. Unauthenticated role.' });
        }
        
        if (allowedRoles.includes(req.user.role)) {
            next();
        } else {
            return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
        }
    };
};

// RBAC Middleware block
exports.hasPermission = (requiredPermission) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ message: 'Access denied. Unauthenticated role.' });
        }

        // Normalize role case just in case
        const userRole = req.user.role.toLowerCase();
        const permissions = ROLE_PERMISSIONS[userRole] || [];

        if (permissions.includes(requiredPermission)) {
            next();
        } else {
            return res.status(403).json({
                message: `Forbidden: Requires '${requiredPermission}' permission.`
            });
        }
    };
};

exports.isAdmin = (req, res, next) => {
    if (req.user && req.user.role && req.user.role.toLowerCase() === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admin only.' });
    }
};

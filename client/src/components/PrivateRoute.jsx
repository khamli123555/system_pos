import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const PrivateRoute = ({ children, role, requiredPermission }) => {
    const { user, loading, hasPermission } = useContext(AuthContext);

    if (loading) return <div>Loading...</div>;

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (requiredPermission) {
        if (!hasPermission(requiredPermission)) {
            return <Navigate to="/" />;
        }
    }

    if (role) {
        const normalizedUserRole = user.role.toLowerCase();
        if (Array.isArray(role)) {
            const normalizedRoles = role.map(r => r.toLowerCase());
            if (!normalizedRoles.includes(normalizedUserRole)) return <Navigate to="/" />;
        } else {
            if (normalizedUserRole !== role.toLowerCase()) return <Navigate to="/" />;
        }
    }

    return children;
};

export default PrivateRoute;

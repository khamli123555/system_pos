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
            if (user.role === 'kitchen') return <Navigate to="/kitchen" />;
            if (user.role === 'admin') return <Navigate to="/dashboard" />;
            if (user.role === 'cashier') return <Navigate to="/cashier" />;
            return <Navigate to="/pos" />;
        }
    }

    if (role) {
        const normalizedUserRole = user.role.toLowerCase();
        
        const redirectHome = () => {
             if (user.role === 'kitchen') return <Navigate to="/kitchen" />;
             if (user.role === 'admin') return <Navigate to="/dashboard" />;
             if (user.role === 'cashier') return <Navigate to="/cashier" />;
             return <Navigate to="/pos" />;
        };

        if (Array.isArray(role)) {
            const normalizedRoles = role.map(r => r.toLowerCase());
            if (!normalizedRoles.includes(normalizedUserRole)) return redirectHome();
        } else {
            if (normalizedUserRole !== role.toLowerCase()) return redirectHome();
        }
    }

    return children;
};

export default PrivateRoute;

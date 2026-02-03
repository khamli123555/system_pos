import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const PrivateRoute = ({ children, role }) => {
    const { user, loading } = useContext(AuthContext);

    if (loading) return <div>Loading...</div>;

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (role) {
        if (Array.isArray(role)) {
            if (!role.includes(user.role)) return <Navigate to="/" />;
        } else {
            if (user.role !== role) return <Navigate to="/" />;
        }
    }

    return children;
};

export default PrivateRoute;

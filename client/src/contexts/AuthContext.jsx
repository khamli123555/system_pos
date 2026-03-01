import { createContext, useState, useEffect } from 'react';
import API from '../config/api';
import { ROLE_PERMISSIONS } from '../config/roles';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    const [loading, setLoading] = useState(true);

    // Configure axios defaults
    if (token) {
        API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }

    useEffect(() => {
        const fetchUser = async () => {
            if (token) {
                try {
                    // Decode token or fetch user profile if endpoint exists
                    // For now, assuming token is valid, or validation happens on usage.
                    // Ideally we have a /me endpoint.
                    // Let's decode or simulate:
                    const storedUser = JSON.parse(localStorage.getItem('user'));
                    if (storedUser) setUser(storedUser);

                } catch (error) {
                    console.error("Auth check failed", error);
                    logout();
                }
            }
            setLoading(false);
        };

        fetchUser();
    }, [token]);

    const login = async (username, password, restaurant_id) => {
        try {
            const res = await API.post('/api/auth/login', { username, password, restaurant_id });
            const { token, user } = res.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);
            API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            return user;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
        delete API.defaults.headers.common['Authorization'];
    };

    const hasPermission = (permission) => {
        if (!user || !user.role) return false;

        // Normalize role case
        const normalizedRole = user.role.toLowerCase();

        // Check imported config
        const permissions = ROLE_PERMISSIONS[normalizedRole] || [];
        return permissions.includes(permission);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, hasPermission }}>
            {children}
        </AuthContext.Provider>
    );
};

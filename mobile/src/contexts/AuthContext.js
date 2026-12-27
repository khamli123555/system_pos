import React, { createContext, useState, useEffect } from 'react';
import API, { setServerHost } from '../config/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [currentScreen, setCurrentScreen] = useState('LOGIN'); // 'LOGIN' | 'WAITER_TABLES' | 'WAITER_MENU' | 'WAITER_CART' | 'WAITER_TRACKING' | 'KITCHEN_KDS'
    const [serverIp, setServerIp] = useState('');
    
    // Shared Waiter Flow State
    const [selectedTable, setSelectedTable] = useState(null); // Table number selected
    const [orderType, setOrderType] = useState('dine-in'); // 'dine-in' | 'takeaway'
    const [mobileCart, setMobileCart] = useState([]);
    const [occupiedTables, setOccupiedTables] = useState([]);

    const login = async (username, password, customIp) => {
        try {
            // If developer specified a custom local IP, set it first!
            if (customIp && customIp.trim()) {
                setServerHost(customIp.trim());
                setServerIp(customIp.trim());
            }
            
            const res = await API.post('/api/auth/login', { username, password });
            const { token, user: userData } = res.data;
            
            setToken(token);
            setUser(userData);
            
            // Set global Axios Authorization header
            API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            
            // Waiter vs Kitchen dynamic navigation
            const role = (userData.role || '').toLowerCase();
            if (role === 'kitchen') {
                setCurrentScreen('KITCHEN_KDS');
            } else if (role === 'waiter') {
                setCurrentScreen('WAITER_TABLES');
            } else {
                // Admin or Cashier roles can access Waiter screen
                setCurrentScreen('WAITER_TABLES');
            }
            
            return { success: true };
        } catch (err) {
            console.error("Login failed:", err);
            const msg = err.response?.data?.message || "Erreur de connexion au serveur.";
            return { success: false, message: msg };
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        setMobileCart([]);
        setSelectedTable(null);
        delete API.defaults.headers.common['Authorization'];
        setCurrentScreen('LOGIN');
    };

    // Shared Cart Helper methods
    const addToMobileCart = (product, customizations) => {
        const itemKey = `${product.id}-${customizations.notes || ''}`;
        
        setMobileCart(prev => {
            const existing = prev.find(item => item.key === itemKey);
            if (existing) {
                return prev.map(item => 
                    item.key === itemKey 
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }
            return [
                ...prev,
                {
                    key: itemKey,
                    product_id: product.id,
                    name: product.name,
                    price: parseFloat(product.price),
                    quantity: 1,
                    notes: customizations.notes || '',
                    category_id: product.category_id
                }
            ];
        });
    };

    const updateCartQuantity = (key, delta) => {
        setMobileCart(prev => 
            prev.map(item => {
                if (item.key === key) {
                    const newQty = item.quantity + delta;
                    return newQty > 0 ? { ...item, quantity: newQty } : null;
                }
                return item;
            }).filter(Boolean)
        );
    };

    const clearMobileCart = () => {
        setMobileCart([]);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            currentScreen,
            setCurrentScreen,
            serverIp,
            setServerIp,
            selectedTable,
            setSelectedTable,
            orderType,
            setOrderType,
            mobileCart,
            addToMobileCart,
            updateCartQuantity,
            clearMobileCart,
            occupiedTables,
            setOccupiedTables,
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
};

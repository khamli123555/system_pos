import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
    ShoppingBag,
    ChefHat,
    LayoutDashboard,
    BarChart3,
    Settings,
    LogOut,
    UtensilsCrossed,
    UserCircle
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';

const Sidebar = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();

    if (location.pathname === '/login') return null;

    const [readyOrdersCount, setReadyOrdersCount] = useState(0);

    /* Polling for ready orders notification */
    useEffect(() => {
        if (!user || (user.role !== 'waiter' && user.role !== 'admin')) return;

        const checkReadyOrders = async () => {
            try {
                // Filter notifications by user ID if waiter
                const endpoint = user.role === 'waiter'
                    ? `http://localhost:5000/api/orders?userId=${user.id}`
                    : 'http://localhost:5000/api/orders';

                const res = await axios.get(endpoint);
                const ready = res.data.filter(o => o.status === 'ready').length;

                if (ready > readyOrdersCount) {
                    // Toast notification only if count increased
                    toast.success(`🍽️ ${ready - readyOrdersCount} nouvelle(s) commande(s) prête(s) !`, {
                        duration: 4000,
                        icon: '🔔'
                    });
                }
                setReadyOrdersCount(ready);
            } catch (err) {
                console.error("Polling error", err);
            }
        };

        checkReadyOrders(); // Initial check
        const interval = setInterval(checkReadyOrders, 10000); // Check every 10s
        return () => clearInterval(interval);
    }, [user, readyOrdersCount]);

    const menuItems = [
        { name: 'POS (Vente)', path: '/pos', icon: <ShoppingBag size={20} />, roles: ['admin', 'waiter'] },
        { name: 'Cuisine (KDS)', path: '/kitchen', icon: <ChefHat size={20} />, roles: ['admin', 'kitchen', 'waiter'] },
        { name: 'Caisse (Overwatch)', path: '/cashier', icon: <LayoutDashboard size={20} />, roles: ['admin'] },
        { name: 'Rapports', path: '/reports', icon: <BarChart3 size={20} />, roles: ['admin'] },
        { name: 'Gestion', path: '/dashboard', icon: <Settings size={20} />, roles: ['admin'] },
    ];

    const filteredItems = menuItems.filter(item => item.roles.includes(user?.role));

    return (
        <div className="h-screen w-64 bg-emerald-950 border-r border-emerald-900/50 flex flex-col font-sans">
            {/* Logo */}
            <div className="h-20 flex items-center px-6 gap-3 border-b border-emerald-900/50 bg-emerald-900/20">
                <div className="bg-orange-500 p-2 rounded-lg">
                    <UtensilsCrossed className="text-white" size={24} />
                </div>
                <span className="text-xl font-black uppercase tracking-widest text-orange-400">Restro</span>
            </div>

            {/* User Profile */}
            <div className="p-6">
                <div className="bg-emerald-900/30 rounded-2xl p-4 border border-emerald-800/20 flex items-center gap-3">
                    <div className="bg-emerald-800 p-2 rounded-full text-emerald-400">
                        <UserCircle size={24} />
                    </div>
                    <div className="min-w-0">
                        <p className="text-xs font-black text-white uppercase truncate">{user?.username || 'Utilisateur'}</p>
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-tighter">{user?.role}</p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-2">
                {filteredItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-4 py-3.5 rounded-xl font-bold text-sm uppercase tracking-tight transition-all relative
                            ${isActive
                                ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/20'
                                : 'text-emerald-400 hover:bg-emerald-900/50 hover:text-emerald-200'}
                        `}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                        {/* Notification Badge for Kitchen */}
                        {item.path === '/kitchen' && readyOrdersCount > 0 && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full animate-pulse shadow-md">
                                {readyOrdersCount}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-emerald-900/50 bg-emerald-900/10">
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm uppercase tracking-tight text-red-900 hover:text-red-400 hover:bg-red-950/20 transition-all"
                >
                    <LogOut size={20} />
                    <span>Déconnexion</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;

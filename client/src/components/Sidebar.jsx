import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import API from '../config/api';
import toast from 'react-hot-toast';
import {
    ShoppingBag,
    ChefHat,
    LayoutDashboard,
    BarChart3,
    Settings,
    LogOut,
    UtensilsCrossed,
    UserCircle,
    Menu,
    X
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { PERMISSIONS } from '../config/roles';

const Sidebar = () => {
    const { user, logout, hasPermission } = useContext(AuthContext);
    const location = useLocation();

    if (location.pathname === '/login') return null;

    const [readyOrdersCount, setReadyOrdersCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    /* Polling for ready orders notification */
    useEffect(() => {
        if (!user || (!hasPermission(PERMISSIONS.CREATE_ORDERS))) return;

        const checkReadyOrders = async () => {
            try {
                // Filter notifications by user ID if waiter
                const endpoint = hasPermission(PERMISSIONS.MANAGE_SETTINGS)
                    ? '/api/orders'
                    : `/api/orders?userId=${user.id}`;

                const res = await API.get(endpoint);
                const ready = res.data.filter(o => o.status === 'READY').length;

                if (ready > readyOrdersCount) {
                    try {
                        const ctx = new (window.AudioContext || window.webkitAudioContext)();
                        const osc = ctx.createOscillator();
                        const gain = ctx.createGain();
                        osc.connect(gain);
                        gain.connect(ctx.destination);
                        osc.type = 'sine';
                        osc.frequency.value = 800;
                        gain.gain.setValueAtTime(0.1, ctx.currentTime);

                        // Play a double beep
                        osc.start(ctx.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
                        osc.stop(ctx.currentTime + 0.1);

                        const osc2 = ctx.createOscillator();
                        const gain2 = ctx.createGain();
                        osc2.connect(gain2);
                        gain2.connect(ctx.destination);
                        osc2.type = 'sine';
                        osc2.frequency.value = 800;
                        gain2.gain.setValueAtTime(0.1, ctx.currentTime + 0.2);

                        osc2.start(ctx.currentTime + 0.2);
                        gain2.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.3);
                        osc2.stop(ctx.currentTime + 0.3);

                    } catch (e) {
                        console.error('Audio play failed', e);
                    }

                    toast.success(`🍽️ ${ready - readyOrdersCount} nouvelle(s) commande(s) prête(s) !`, {
                        duration: 5000,
                        icon: '🔔',
                        style: { background: '#059669', color: '#fff', fontWeight: 'bold' }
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
    }, [user, readyOrdersCount, hasPermission]);

    const menuItems = [
        { name: 'POS (Vente)', path: '/pos', icon: <ShoppingBag size={20} />, permission: PERMISSIONS.CREATE_ORDERS },
        { name: 'Cuisine (KDS)', path: '/kitchen', icon: <ChefHat size={20} />, permission: PERMISSIONS.VIEW_KITCHEN_ORDERS },
        { name: 'Caisse (Overwatch)', path: '/cashier', icon: <LayoutDashboard size={20} />, permission: PERMISSIONS.MANAGE_OWN_SESSION },
        { name: 'Rapports', path: '/reports', icon: <BarChart3 size={20} />, permission: PERMISSIONS.VIEW_GLOBAL_REPORTS },
        { name: 'Gestion', path: '/dashboard', icon: <Settings size={20} />, permission: PERMISSIONS.MANAGE_SETTINGS },
    ];

    const filteredItems = menuItems.filter(item => hasPermission(item.permission));

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed bottom-6 left-6 z-50 bg-emerald-600 dark:bg-emerald-700 text-white p-4 rounded-full shadow-[0_4px_20px_rgba(5,150,105,0.4)] transition-transform active:scale-90"
            >
                {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            {/* Backdrop for Mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}

            <div className={`fixed lg:static inset-y-0 left-0 h-screen w-64 shrink-0 bg-clair-cream dark:bg-dark-950 border-r border-clair-border dark:border-dark-800 flex flex-col font-sans transition-transform duration-300 z-50 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                {/* Logo */}
                <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 gap-3 border-b border-clair-border dark:border-dark-800 bg-clair-card dark:bg-dark-900/50 transition-colors duration-300">
                    <div className="bg-orange-500 p-2 rounded-lg">
                        <UtensilsCrossed className="text-white" size={24} />
                    </div>
                    <span className="inline text-xl font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">Restro</span>
                </div>

                {/* User Profile */}
                <div className="p-2 lg:p-6 mb-2">
                    <div className="bg-clair-card dark:bg-dark-900/50 rounded-2xl p-2 lg:p-4 border border-clair-border dark:border-dark-800 flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-3 transition-colors duration-300">
                        <div className="bg-emerald-100 dark:bg-emerald-800 p-2 rounded-full text-emerald-600 dark:text-emerald-400">
                            <UserCircle size={24} />
                        </div>
                        <div className="block min-w-0">
                            <p className="text-xs font-black text-clair-dark dark:text-white uppercase truncate">{user?.username || 'Utilisateur'}</p>
                            <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-500 uppercase tracking-tighter">{user?.role}</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-2 lg:px-4 space-y-2 overflow-y-auto no-scrollbar">
                    {filteredItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `
                            flex items-center justify-center lg:justify-start gap-3 px-2 lg:px-4 py-3.5 rounded-xl font-bold text-sm uppercase tracking-tight transition-all relative
                            ${isActive
                                    ? 'bg-orange-500 dark:bg-orange-600 text-white shadow-lg shadow-orange-500/20'
                                    : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 hover:text-emerald-800 dark:hover:text-emerald-200'}
                        `}
                            title={item.name}
                        >
                            {item.icon}
                            <span className="inline">{item.name}</span>
                            {/* Notification Badge for Kitchen */}
                            {item.path === '/kitchen' && readyOrdersCount > 0 && (
                                <span className="absolute right-1 top-1 lg:right-3 lg:top-1/2 lg:-translate-y-1/2 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full animate-pulse shadow-md">
                                    {readyOrdersCount}
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* Footer Actions */}
                <div className="p-2 lg:p-4 border-t border-clair-border dark:border-dark-800 bg-clair-card dark:bg-emerald-900/10 flex flex-col gap-3 transition-colors duration-300">
                    <div className="flex justify-center mb-2">
                        <ThemeToggle />
                    </div>
                    <button
                        onClick={logout}
                        title="Déconnexion"
                        className="w-full flex items-center justify-center lg:justify-start gap-3 px-2 lg:px-4 py-3 rounded-xl font-bold text-sm uppercase tracking-tight text-red-600 dark:text-red-900 hover:text-red-700 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                    >
                        <LogOut size={20} />
                        <span className="inline">Déconnexion</span>
                    </button>
                </div>
            </div>
        </>
    );
};

export default Sidebar;

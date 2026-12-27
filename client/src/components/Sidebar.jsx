import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import API from '../config/api';
import toast from 'react-hot-toast';
import {
    LogOut,
    Menu,
    X,
    ShoppingBag,
    ChefHat,
    Wallet,
    BarChart3,
    LayoutDashboard,
    UtensilsCrossed
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { PERMISSIONS } from '../config/roles';

const getIconForPath = (path) => {
    switch (path) {
        case '/dashboard': return LayoutDashboard;
        case '/pos': return ShoppingBag;
        case '/kitchen': return ChefHat;
        case '/cashier': return Wallet;
        case '/reports': return BarChart3;
        default: return LayoutDashboard;
    }
};

const Sidebar = () => {
    const { user, logout, hasPermission } = useContext(AuthContext);
    const location = useLocation();
    const [readyOrdersCount, setReadyOrdersCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);

    if (location.pathname === '/login') return null;

    useEffect(() => {
        if (!user || !hasPermission(PERMISSIONS.CREATE_ORDERS)) return;

        const checkReadyOrders = async () => {
            try {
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
                        osc.start(ctx.currentTime);
                        gain.gain.exponentialRampToValueAtTime(0.00001, ctx.currentTime + 0.1);
                        osc.stop(ctx.currentTime + 0.1);
                    } catch (e) {
                        console.error('Audio play failed', e);
                    }

                    toast.success(`${ready - readyOrdersCount} commande(s) prête(s) !`, {
                        duration: 5000,
                        icon: '🔔',
                    });
                }
                setReadyOrdersCount(ready);
            } catch (err) {
                console.error("Polling error", err);
            }
        };

        checkReadyOrders();
        const interval = setInterval(checkReadyOrders, 10000);
        return () => clearInterval(interval);
    }, [user, readyOrdersCount, hasPermission]);

    const menuItems = [
        { name: 'POS & Prise', path: '/pos', permission: PERMISSIONS.CREATE_ORDERS },
        { name: 'Cuisine (KDS)', path: '/kitchen', permission: PERMISSIONS.VIEW_KITCHEN_ORDERS },
        { name: 'Caisse', path: '/cashier', permission: PERMISSIONS.MANAGE_OWN_SESSION },
        { name: 'Rapports', path: '/reports', permission: PERMISSIONS.VIEW_GLOBAL_REPORTS },
        { name: 'Gestion', path: '/dashboard', permission: PERMISSIONS.MANAGE_SETTINGS },
    ];

    const filteredItems = menuItems.filter(item => hasPermission(item.permission));

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed bottom-6 left-6 z-50 bg-[#141413] dark:bg-amber-500 text-white dark:text-[#0B0C0E] p-3.5 rounded-2xl shadow-xl transition-transform active:scale-95"
            >
                {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            {/* Backdrop for Mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Shell */}
            <aside className={`fixed lg:static inset-y-0 left-0 h-screen w-64 shrink-0 flex z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                {/* Subtle Traditional Zellij Edge */}
                <div className="w-1.5 h-full bg-zellij-vertical shrink-0 opacity-90" />

                <div className="flex-1 flex flex-col h-full bg-white/90 dark:bg-[#111317]/95 backdrop-blur-xl border-r border-black/[0.06] dark:border-white/[0.07]">
                    {/* Brand Header */}
                    <div className="px-5 py-6 flex items-center gap-3 border-b border-black/[0.06] dark:border-white/[0.06]">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 shrink-0">
                            <UtensilsCrossed size={20} />
                        </div>
                        <div className="min-w-0">
                            <h2 className="font-serif text-xl font-bold tracking-tight leading-none text-[#141413] dark:text-white truncate">
                                Resto Tetouan
                            </h2>
                            <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                                POS 2027
                            </span>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 px-3 py-5 space-y-1.5 overflow-y-auto no-scrollbar">
                        {filteredItems.map((item) => {
                            const Icon = getIconForPath(item.path);
                            return (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setIsOpen(false)}
                                    className={({ isActive }) => `
                                        flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-semibold transition-all duration-200 relative
                                        ${isActive
                                            ? 'bg-[#141413] dark:bg-amber-500/15 text-white dark:text-amber-400 shadow-sm ring-1 ring-black/5 dark:ring-amber-500/30'
                                            : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-[#141413] dark:hover:text-white'
                                        }
                                    `}
                                >
                                    {({ isActive }) => (
                                        <>
                                            <div className="flex items-center gap-3">
                                                <Icon size={18} className={isActive ? 'text-amber-400' : ''} />
                                                <span>{item.name}</span>
                                            </div>
                                            {item.path === '/kitchen' && readyOrdersCount > 0 && (
                                                <span className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                                                    {readyOrdersCount}
                                                </span>
                                            )}
                                        </>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>

                    {/* Footer: User Info + Theme + Logout */}
                    <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.06] space-y-3">
                        <div className="flex items-center justify-between px-2">
                            <div className="min-w-0">
                                <p className="text-xs font-bold text-[#141413] dark:text-white truncate">
                                    {user?.username || 'Staff'}
                                </p>
                                <p className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                                    {user?.role || ''}
                                </p>
                            </div>
                            <ThemeToggle />
                        </div>

                        <button
                            onClick={logout}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-500/5 hover:bg-red-500/15 transition-colors border border-red-500/15"
                        >
                            <LogOut size={15} />
                            <span>Déconnexion</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;

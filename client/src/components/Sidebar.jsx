import React, { useContext, useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import API from '../config/api';
import toast from 'react-hot-toast';
import {
    LogOut,
    Menu,
    X
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { PERMISSIONS } from '../config/roles';

// Moroccan Cobalt/Emerald Themed SVG Icons
const TagineIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C12 2 16 9 17 11C18 13 19 14.5 19 16C19 18.2 15.86 20 12 20C8.14 20 5 18.2 5 16C5 14.5 6 13 7 11C8 9 12 2 12 2Z" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3 17.5C3 17.5 5.5 16 12 16C18.5 16 21 17.5 21 17.5C21 19.5 17 21 12 21C7 21 3 19.5 3 17.5Z" fill="#ffffff" stroke="#334155" strokeWidth="1.5"/>
        <circle cx="12" cy="2" r="1.5" fill="#ffffff" stroke="#334155" strokeWidth="1"/>
    </svg>
);

const DashboardIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C12 2 16 9 17 11C18 13 19 14.5 19 16C19 18.2 15.86 20 12 20C8.14 20 5 18.2 5 16C5 14.5 6 13 7 11C8 9 12 2 12 2Z" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3 17.5C3 17.5 5.5 16 12 16C18.5 16 21 17.5 21 17.5C21 19.5 17 21 12 21C7 21 3 19.5 3 17.5Z" fill="#ffffff" stroke="#334155" strokeWidth="1.5"/>
        <circle cx="12" cy="2" r="1.5" fill="#ffffff" stroke="#334155" strokeWidth="1"/>
        <circle cx="15" cy="8" r="2.2" fill="#cbd5e1" stroke="#334155" strokeWidth="1"/>
        <circle cx="15" cy="8" r="0.8" fill="#ffffff"/>
    </svg>
);

const KitchenIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2C12 2 16 9 17 11C18 13 19 14.5 19 16C19 18.2 15.86 20 12 20C8.14 20 5 18.2 5 16C5 14.5 6 13 7 11C8 9 12 2 12 2Z" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M3 17.5C3 17.5 5.5 16 12 16C18.5 16 21 17.5 21 17.5C21 19.5 17 21 12 21C7 21 3 19.5 3 17.5Z" fill="#ffffff" stroke="#334155" strokeWidth="1.5"/>
        <circle cx="12" cy="2" r="1.5" fill="#ffffff" stroke="#334155" strokeWidth="1"/>
        <path d="M12 7.5C13 7.5 13.5 7 13.5 6.5C13.5 6 13 5.5 12 5.5C11 5.5 10.5 6 10.5 6.5C10.5 7 11 7.5 12 7.5Z" fill="#cbd5e1" stroke="#334155" strokeWidth="1.2"/>
    </svg>
);

const ClipboardIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="6" y="5" width="12" height="14" rx="2" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5"/>
        <path d="M10 3H14V6H10V3Z" fill="#ffffff" stroke="#334155" strokeWidth="1.2"/>
        <circle cx="14" cy="14" r="3" fill="#ffffff" stroke="#334155" strokeWidth="1.2"/>
        <path d="M12.8 14L13.6 14.8L15.2 13.2" stroke="#007A53" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const TablesIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="4" y="4" width="7" height="7" rx="1.5" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5"/>
        <rect x="13" y="4" width="7" height="7" rx="1.5" fill="#ffffff" stroke="#334155" strokeWidth="1.5"/>
        <rect x="4" y="13" width="7" height="7" rx="1.5" fill="#ffffff" stroke="#334155" strokeWidth="1.5"/>
        <rect x="13" y="13" width="7" height="7" rx="1.5" fill={active ? "#cbd5e1" : "#ffffff"} stroke="#334155" strokeWidth="1.5"/>
    </svg>
);

const SettingsIcon = ({ active }) => (
    <svg className="w-8 h-8 transition-all duration-300" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="3.5" fill={active ? "#007A53" : "#cbd5e1"} stroke="#334155" strokeWidth="1.5"/>
        <path d="M12 2V4M12 20V22M2 12H4M20 12H22M5.5 5.5L7 7M17 17L18.5 18.5M5.5 18.5L7 17M17 7L18.5 5.5" stroke="#334155" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
);

const getIconForPath = (path, isActive) => {
    switch(path) {
        case '/dashboard': return <DashboardIcon active={isActive} />;
        case '/pos': return <TagineIcon active={isActive} />;
        case '/kitchen': return <KitchenIcon active={isActive} />;
        case '/cashier': return <ClipboardIcon active={isActive} />;
        case '/reports': return <TablesIcon active={isActive} />;
        default: return <SettingsIcon active={isActive} />;
    }
};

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
                        style: { background: '#007A53', color: '#fff', fontWeight: 'bold' }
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
        { name: 'POS (Vente)', path: '/pos', permission: PERMISSIONS.CREATE_ORDERS },
        { name: 'Cuisine (KDS)', path: '/kitchen', permission: PERMISSIONS.VIEW_KITCHEN_ORDERS },
        { name: 'Caisse (Overwatch)', path: '/cashier', permission: PERMISSIONS.MANAGE_OWN_SESSION },
        { name: 'Rapports', path: '/reports', permission: PERMISSIONS.VIEW_GLOBAL_REPORTS },
        { name: 'Gestion', path: '/dashboard', permission: PERMISSIONS.MANAGE_SETTINGS },
    ];

    const filteredItems = menuItems.filter(item => hasPermission(item.permission));

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="lg:hidden fixed bottom-6 left-6 z-50 bg-[#005CA9] text-white p-4 rounded-full shadow-[0_4px_20px_rgba(0,92,169,0.4)] transition-transform active:scale-90"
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

            {/* Sidebar main body */}
            <div className={`fixed lg:static inset-y-0 left-0 h-screen w-64 shrink-0 bg-slate-50 dark:bg-slate-950 flex z-50 transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                
                {/* Left zellij stripe vertical border */}
                <div className="w-5 h-full bg-zellij-vertical border-r border-slate-200 dark:border-slate-800 shrink-0" />

                {/* Main panel */}
                <div className="flex-1 flex flex-col h-full border-r border-slate-200 dark:border-slate-800 relative overflow-hidden bg-white/70 dark:bg-slate-900/70 backdrop-blur-md">
                    
                    {/* Brand header / Moroccan Arch visual */}
                    <div className="p-6 pb-2 pt-8 flex flex-col items-center shrink-0">
                        {/* Arched pattern visual */}
                        <div className="w-16 h-20 bg-slate-50 dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-t-full flex items-center justify-center p-2 shadow-inner relative overflow-hidden select-none">
                            <div className="absolute top-0 inset-x-0 h-2 bg-zellij" />
                            <div className="w-full h-full rounded-t-full bg-white dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm">
                                <svg className="w-6 h-6 text-[#005CA9]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M18 8H14V3h4a3 3 0 0 1 3 3v2a3 3 0 0 1-3 3Z" />
                                    <path d="M18 11v9a1 1 0 0 1-2 0v-9" />
                                    <path d="M4 3v7a6 6 0 0 0 4 5.65v5.35a1 1 0 0 0 2 0v-5.35A6 6 0 0 0 14 10V3" strokeWidth="1.5" />
                                </svg>
                            </div>
                        </div>
                        <h2 className="mt-3 font-serif text-lg font-black tracking-widest text-[#005CA9] dark:text-white uppercase leading-none">
                            Resto
                        </h2>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-[#007A53] mt-1 select-none">Tétouan</span>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 px-4 py-6 space-y-3 overflow-y-auto no-scrollbar">
                        {filteredItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) => `
                                flex flex-col items-center justify-center py-4 px-2 rounded-2xl font-bold text-[11px] uppercase tracking-widest transition-all duration-300 relative group
                                ${isActive
                                    ? 'bg-slate-50 dark:bg-slate-800 text-[#005CA9] dark:text-white border border-slate-200 dark:border-slate-700 shadow-sm font-black'
                                    : 'text-slate-650 dark:text-gray-400 hover:bg-slate-50/50 hover:text-[#005CA9]'
                                }
                            `}
                                title={item.name}
                            >
                                {({ isActive }) => (
                                    <>
                                        {/* Active blue left indicator bar */}
                                        {isActive && (
                                            <div className="absolute left-0 top-1/4 bottom-1/4 w-1.5 bg-[#005CA9] rounded-r-md" />
                                        )}

                                        <div className="mb-2">
                                            {getIconForPath(item.path, isActive)}
                                        </div>

                                        <span className="text-center text-[10px] uppercase font-black text-slate-800 dark:text-gray-200 tracking-wider">
                                            {item.name}
                                        </span>

                                        {/* Notification Badge for Kitchen */}
                                        {item.path === '/kitchen' && readyOrdersCount > 0 && (
                                            <span className="absolute right-4 top-4 bg-red-500 text-white text-[9px] font-black w-4.5 h-4.5 flex items-center justify-center rounded-full animate-pulse shadow-md">
                                                {readyOrdersCount}
                                            </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </nav>

                    {/* Bottom profile / logout */}
                    <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-slate-50/40 dark:bg-slate-900/40 flex flex-col gap-3 shrink-0 select-none">
                        <div className="flex justify-center mb-1">
                            <ThemeToggle />
                        </div>
                        <button
                            onClick={logout}
                            title="Déconnexion"
                            className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all border border-transparent hover:border-red-200 dark:hover:border-red-900/30"
                        >
                            <LogOut size={16} />
                            <span>Déconnexion</span>
                        </button>
                    </div>

                </div>
            </div>
        </>
    );
};

export default Sidebar;

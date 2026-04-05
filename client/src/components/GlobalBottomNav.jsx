import React, { useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
    ChefHat, LogOut, Clock, ListOrdered, UtensilsCrossed,
    LayoutDashboard, FileBarChart, ShoppingCart
} from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeToggle } from './ThemeToggle';

const GlobalBottomNav = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    if (!user || location.pathname === '/login' || location.pathname === '/' || location.pathname.startsWith('/menu')) {
        return null;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isAdmin   = user.role === 'admin';
    const isCashier = user.role === 'cashier';
    const isKitchen = user.role === 'kitchen';
    const isWaiter  = user.role === 'waiter';

    const navItems = [
        ...(isAdmin || isCashier || isWaiter ? [{
            to:    '/pos',
            icon:  UtensilsCrossed,
            label: 'Caisse',
            color: '#FC5C65',
        }] : []),
        ...(isWaiter ? [{
            to:    '/mes-envois',
            icon:  ListOrdered,
            label: 'Envois',
            color: '#FC5C65',
        }] : []),
        ...(isAdmin || isKitchen ? [{
            to:    '/kitchen',
            icon:  ChefHat,
            label: 'Cuisine',
            color: '#44BD32',
        }] : []),
        ...(isAdmin || isCashier ? [{
            to:    '/cashier',
            icon:  Clock,
            label: 'Caissier',
            color: '#4B6584',
        }] : []),
        ...(isAdmin ? [{
            to:    '/dashboard',
            icon:  LayoutDashboard,
            label: 'Dashboard',
            color: '#E1B12C',
        }] : []),
        ...(isAdmin ? [{
            to:    '/reports',
            icon:  FileBarChart,
            label: 'Rapports',
            color: '#E1B12C',
        }] : []),
    ];

    return (
        <aside className="fixed left-0 top-0 h-full w-[72px] flex flex-col items-center py-4 z-50 bg-light-surface dark:bg-dark-700 border-r border-light-border dark:border-white/5 shadow-sidebar transition-colors duration-200">
            {/* Brand logo pill */}
            <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-6 shrink-0"
                style={{
                    background: 'linear-gradient(135deg, #FC5C65, #E84250)',
                    boxShadow: '0 4px 16px rgba(252,92,101,0.4)',
                }}
            >
                <UtensilsCrossed size={16} className="text-white" strokeWidth={2.5} />
            </div>

            {/* User avatar/role chip */}
            <div className="w-10 h-10 rounded-xl bg-light-card dark:bg-white/8 border border-light-border dark:border-white/10 flex items-center justify-center mb-4 shrink-0" title={user.username}>
                <span className="text-[10px] font-black text-dark-700 dark:text-white uppercase">
                    {user.username?.charAt(0)}
                </span>
            </div>

            {/* Thin divider */}
            <div className="w-8 h-px bg-light-border dark:bg-white/10 mb-4 shrink-0" />

            {/* Nav Links */}
            <nav className="flex flex-col items-center gap-1 flex-1 w-full px-2 overflow-y-auto no-scrollbar">
                {navItems.map(({ to, icon: Icon, label, color }) => (
                    <NavLink
                        key={to}
                        to={to}
                        title={label}
                        className={({ isActive }) =>
                            `relative flex flex-col items-center justify-center w-full h-[52px] rounded-xl transition-all duration-200 group ${
                                isActive
                                    ? 'text-white'
                                    : 'text-dark-600 dark:text-white/40 hover:text-dark-900 dark:hover:text-white/80 hover:bg-light-card dark:hover:bg-white/5'
                            }`
                        }
                        style={({ isActive }) => isActive ? {
                            background: `${color}22`,
                            borderLeft: `3px solid ${color}`,
                            boxShadow: `0 0 16px ${color}30`,
                        } : { borderLeft: '3px solid transparent' }}
                    >
                        {({ isActive }) => (
                            <>
                                <Icon
                                    size={18}
                                    strokeWidth={isActive ? 2.5 : 1.8}
                                    style={{ color: isActive ? color : undefined }}
                                />
                                <span
                                    className="text-[7.5px] mt-0.5 font-black uppercase tracking-wider leading-none"
                                    style={{ color: isActive ? color : undefined }}
                                >
                                    {label}
                                </span>

                                {/* Tooltip */}
                                <div
                                    className="absolute left-full ml-3 px-2.5 py-1.5 text-white text-xs rounded-xl font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-150 shadow-2xl z-[200] border border-light-border dark:border-white/10 bg-dark-900 dark:bg-dark-900"
                                >
                                    {label}
                                    <div
                                        className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent"
                                        style={{ borderRightColor: '#1A1C1E' }}
                                    />
                                </div>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom: theme + logout */}
            <div className="flex flex-col items-center gap-2 w-full px-2 shrink-0 pt-2">
                <div className="w-8 h-px bg-light-border dark:bg-white/10 mb-1" />

                <ThemeToggle />

                <button
                    onClick={handleLogout}
                    title="Déconnexion"
                    className="flex flex-col items-center justify-center w-full h-[52px] rounded-xl text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group border border-transparent hover:border-red-500/20"
                >
                    <LogOut size={17} strokeWidth={1.8} className="group-hover:-translate-x-0.5 transition-transform" />
                    <span className="text-[7.5px] mt-0.5 font-black uppercase tracking-wider">Quitter</span>
                </button>
            </div>
        </aside>
    );
};

export default GlobalBottomNav;

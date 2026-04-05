import React, { useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChefHat, ShoppingCart, LogOut, Clock, ListOrdered, UtensilsCrossed, LayoutDashboard, FileBarChart } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';

const GlobalBottomNav = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    // Do not show on login page or if user is not logged in
    if (!user || location.pathname === '/login' || location.pathname.startsWith('/menu')) {
        return null;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isAdmin = user.role === 'admin';
    const isCashier = user.role === 'cashier';
    const isKitchen = user.role === 'kitchen';
    const isWaiter = user.role === 'waiter';

    return (
        <div className="fixed bottom-0 left-0 right-0 h-20 md:h-24 bg-white/70 dark:bg-dark-950/80 backdrop-blur-xl border-t border-clair-border dark:border-white/10 flex items-center justify-center shadow-[0_-10px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-50 transition-all duration-300 px-4">
            
            <div className="max-w-4xl w-full flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                
                {/* Main Navigation links */}
                <div className="flex items-center gap-2 md:gap-6 flex-1 justify-center">

                    {(isAdmin || isCashier || isWaiter) && (
                        <NavLink
                            to="/pos"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl transition-all duration-300 ${isActive ? 'text-white bg-gradient-to-tr from-orange-500 to-orange-400 dark:from-emerald-600 dark:to-emerald-400 font-black shadow-[0_8px_20px_rgba(249,115,22,0.4)] dark:shadow-[0_8px_20px_rgba(16,185,129,0.3)] scale-110 -translate-y-2' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <UtensilsCrossed size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] md:text-xs uppercase tracking-widest">Caisse</span>
                        </NavLink>
                    )}

                    {(isAdmin || isCashier || isWaiter) && isWaiter && (
                        <NavLink
                            to="/kitchen"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl transition-all duration-300 ${isActive ? 'text-white bg-gradient-to-tr from-orange-500 to-orange-400 dark:from-emerald-600 dark:to-emerald-400 font-black shadow-[0_8px_20px_rgba(249,115,22,0.4)] dark:shadow-[0_8px_20px_rgba(16,185,129,0.3)] scale-110 -translate-y-2' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <ListOrdered size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] md:text-xs uppercase tracking-widest">Mes Env.</span>
                        </NavLink>
                    )}

                    {(isAdmin || isKitchen) && (
                        <NavLink
                            to="/kitchen"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl transition-all duration-300 ${isActive ? 'text-white bg-gradient-to-tr from-orange-500 to-orange-400 dark:from-emerald-600 dark:to-emerald-400 font-black shadow-[0_8px_20px_rgba(249,115,22,0.4)] dark:shadow-[0_8px_20px_rgba(16,185,129,0.3)] scale-110 -translate-y-2' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <ChefHat size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] md:text-xs uppercase tracking-widest">Cuisine</span>
                        </NavLink>
                    )}
                    
                    {(isAdmin || isCashier) && (
                        <NavLink
                            to="/cashier"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl transition-all duration-300 ${isActive ? 'text-white bg-gradient-to-tr from-orange-500 to-orange-400 dark:from-emerald-600 dark:to-emerald-400 font-black shadow-[0_8px_20px_rgba(249,115,22,0.4)] dark:shadow-[0_8px_20px_rgba(16,185,129,0.3)] scale-110 -translate-y-2' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <Clock size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] md:text-xs uppercase tracking-widest">Session</span>
                        </NavLink>
                    )}

                    {isAdmin && (
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl transition-all duration-300 ${isActive ? 'text-white bg-gradient-to-tr from-indigo-500 to-indigo-400 font-black shadow-[0_8px_20px_rgba(99,102,241,0.4)] scale-110 -translate-y-2' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/10'}`}
                        >
                            <LayoutDashboard size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
                            <span className="text-[10px] md:text-xs uppercase tracking-widest">Admin</span>
                        </NavLink>
                    )}
                </div>

                {/* Vertical Divider */}
                <div className="hidden md:block w-px h-10 bg-gray-300 dark:bg-white/10 mx-4 rounded-full"></div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="flex flex-col items-center justify-center w-20 md:w-28 h-16 md:h-[72px] rounded-2xl text-red-500 font-bold hover:bg-red-50 hover:text-red-600 dark:bg-red-500/5 dark:hover:bg-red-500/20 transition-all duration-300 shrink-0 group"
                >
                    <LogOut size={24} className="mb-1 group-hover:scale-110 transition-transform" />
                    <span className="text-[10px] md:text-xs uppercase tracking-widest whitespace-nowrap">Déconnexion</span>
                </button>
            </div>
        </div>
    );
};

export default GlobalBottomNav;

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
        <div className="fixed bottom-0 left-0 right-0 h-[68px] bg-white dark:bg-dark-950/95 backdrop-blur-xl border-t border-gray-200 dark:border-white/10 flex items-center justify-center shadow-lg shadow-black/5 z-50 transition-all duration-300 px-4">
            
            <div className="max-w-4xl w-full flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
                
                {/* Main Navigation links */}
                <div className="flex items-center gap-2 md:gap-6 flex-1 justify-center">

                    {(isAdmin || isCashier || isWaiter) && (
                        <NavLink
                            to="/pos"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl transition-all duration-200 ${isActive ? 'text-white bg-slate-900 dark:bg-emerald-600 font-bold shadow-md transform -translate-y-1' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 font-semibold dark:hover:bg-white/10'}`}
                        >
                            {({ isActive }) => (
                                <>
                                    <UtensilsCrossed size={18} className="mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider">Caisse</span>
                                </>
                            )}
                        </NavLink>
                    )}

                    {(isAdmin || isCashier || isWaiter) && isWaiter && (
                        <NavLink
                            to="/kitchen"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl transition-all duration-200 ${isActive ? 'text-white bg-slate-900 dark:bg-emerald-600 font-bold shadow-md transform -translate-y-1' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 font-semibold dark:hover:bg-white/10'}`}
                        >
                            {({ isActive }) => (
                                <>
                                    <ListOrdered size={18} className="mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider">Mes Env.</span>
                                </>
                            )}
                        </NavLink>
                    )}

                    {(isAdmin || isKitchen) && (
                        <NavLink
                            to="/kitchen"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl transition-all duration-200 ${isActive ? 'text-white bg-slate-900 dark:bg-emerald-600 font-bold shadow-md transform -translate-y-1' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 font-semibold dark:hover:bg-white/10'}`}
                        >
                            {({ isActive }) => (
                                <>
                                    <ChefHat size={18} className="mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider">Cuisine</span>
                                </>
                            )}
                        </NavLink>
                    )}
                    
                    {(isAdmin || isCashier) && (
                        <NavLink
                            to="/cashier"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl transition-all duration-200 ${isActive ? 'text-white bg-slate-900 dark:bg-emerald-600 font-bold shadow-md transform -translate-y-1' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 font-semibold dark:hover:bg-white/10'}`}
                        >
                            {({ isActive }) => (
                                <>
                                    <Clock size={18} className="mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider">Session</span>
                                </>
                            )}
                        </NavLink>
                    )}

                    {isAdmin && (
                        <NavLink
                            to="/dashboard"
                            className={({ isActive }) => `flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl transition-all duration-200 ${isActive ? 'text-white bg-slate-900 dark:bg-emerald-600 font-bold shadow-md transform -translate-y-1' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-gray-400 font-semibold dark:hover:bg-white/10'}`}
                        >
                            {({ isActive }) => (
                                <>
                                    <LayoutDashboard size={18} className="mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider">Admin</span>
                                </>
                            )}
                        </NavLink>
                    )}
                </div>

                {/* Vertical Divider */}
                <div className="hidden md:block w-px h-8 bg-gray-200 dark:bg-white/10 mx-2"></div>

                {/* Logout Button */}
                <button
                    onClick={handleLogout}
                    className="flex flex-col items-center justify-center w-20 md:w-24 h-14 rounded-xl text-red-500 font-bold hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 transition-all duration-200 shrink-0 group"
                >
                    <LogOut size={18} className="mb-0.5 group-hover:-translate-y-1 transition-transform" />
                    <span className="text-[9px] md:text-[10px] uppercase tracking-wider whitespace-nowrap">Déconnexion</span>
                </button>
            </div>
        </div>
    );
};

export default GlobalBottomNav;

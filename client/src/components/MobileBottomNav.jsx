import React, { useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChefHat, ShoppingCart, LogOut, Clock, ListOrdered, UtensilsCrossed } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';

const MobileBottomNav = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

    // Do not show on login page or for admin/cashier
    if (!user || user.role === 'admin' || user.role === 'cashier' || location.pathname === '/login') {
        return null;
    }

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isKitchen = user.role === 'kitchen';
    const isWaiter = user.role === 'waiter';

    return (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-dark-900 border-t border-clair-border dark:border-dark-800 flex items-center justify-around px-2 py-2 pb-safe shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.3)] z-50">
            {isWaiter && (
                <>
                    <NavLink
                        to="/pos"
                        className={({ isActive }) => `flex flex-col items-center justify-center w-20 h-14 rounded-xl transition-all ${isActive ? 'text-orange-600 dark:text-emerald-500 bg-orange-50 dark:bg-emerald-500/10 font-black' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                        <UtensilsCrossed size={22} className="mb-1" />
                        <span className="text-[10px] uppercase tracking-wider">Commander</span>
                    </NavLink>

                    <NavLink
                        to="/kitchen"
                        className={({ isActive }) => `flex flex-col items-center justify-center w-20 h-14 rounded-xl transition-all ${isActive ? 'text-orange-600 dark:text-emerald-500 bg-orange-50 dark:bg-emerald-500/10 font-black' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/5'}`}
                    >
                        <ListOrdered size={22} className="mb-1" />
                        <span className="text-[10px] uppercase tracking-wider">Mes Env.</span>
                    </NavLink>
                </>
            )}

            {isKitchen && (
                <NavLink
                    to="/kitchen"
                    className={({ isActive }) => `flex flex-col items-center justify-center w-24 h-14 rounded-xl transition-all ${isActive ? 'text-orange-600 dark:text-emerald-500 bg-orange-50 dark:bg-emerald-500/10 font-black' : 'text-gray-500 dark:text-gray-400 font-bold hover:bg-black/5 dark:hover:bg-white/5'}`}
                >
                    <ChefHat size={22} className="mb-1" />
                    <span className="text-[10px] uppercase tracking-wider">Cuisine</span>
                </NavLink>
            )}

            <button
                onClick={handleLogout}
                className="flex flex-col items-center justify-center w-20 h-14 rounded-xl text-red-500 dark:text-red-400 font-bold hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
            >
                <LogOut size={22} className="mb-1" />
                <span className="text-[10px] uppercase tracking-wider">Quitter</span>
            </button>
        </div>
    );
};

export default MobileBottomNav;

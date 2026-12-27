import React, { useContext } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChefHat, LogOut, ListOrdered, UtensilsCrossed } from 'lucide-react';
import { AuthContext } from '../contexts/AuthContext';

const MobileBottomNav = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();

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
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-[#111317]/95 backdrop-blur-xl border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-around px-3 py-2 z-50">
            {isWaiter && (
                <>
                    <NavLink
                        to="/pos"
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center w-24 py-2 rounded-xl transition-all text-[11px] font-semibold ${
                                isActive
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/5'
                            }`
                        }
                    >
                        <UtensilsCrossed size={20} className="mb-1" />
                        <span>Commander</span>
                    </NavLink>

                    <NavLink
                        to="/kitchen"
                        className={({ isActive }) =>
                            `flex flex-col items-center justify-center w-24 py-2 rounded-xl transition-all text-[11px] font-semibold ${
                                isActive
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                    : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/5'
                            }`
                        }
                    >
                        <ListOrdered size={20} className="mb-1" />
                        <span>Suivi</span>
                    </NavLink>
                </>
            )}

            {isKitchen && (
                <NavLink
                    to="/kitchen"
                    className={({ isActive }) =>
                        `flex flex-col items-center justify-center w-28 py-2 rounded-xl transition-all text-[11px] font-semibold ${
                            isActive
                                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                : 'text-zinc-500 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/5'
                        }`
                    }
                >
                    <ChefHat size={20} className="mb-1" />
                    <span>Cuisine</span>
                </NavLink>
            )}

            <button
                onClick={handleLogout}
                className="flex flex-col items-center justify-center w-24 py-2 rounded-xl text-red-500 dark:text-red-400 text-[11px] font-semibold hover:bg-red-500/10 transition-all"
            >
                <LogOut size={20} className="mb-1" />
                <span>Quitter</span>
            </button>
        </div>
    );
};

export default MobileBottomNav;

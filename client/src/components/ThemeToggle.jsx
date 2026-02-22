import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export const ThemeToggle = () => {
    // Initialize theme to 'dark' to prevent flashes if it's not set
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');

    useEffect(() => {
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    }, [theme]);

    return (
        <button
            onClick={() => setTheme(theme === 'dark' ? 'clair' : 'dark')}
            className={`p-2 rounded-xl transition-all border ${theme === 'dark'
                ? 'bg-dark-800 border-dark-900 text-yellow-400 hover:bg-dark-700 hover:text-yellow-300 shadow-md'
                : 'bg-clair-orange/10 border-clair-orange/20 text-clair-orange hover:bg-clair-orange/20 hover:scale-105 shadow-sm'
                }`}
            title={theme === 'dark' ? "Passer au thème Clair" : "Passer au thème Nuit"}
        >
            {theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
    );
};

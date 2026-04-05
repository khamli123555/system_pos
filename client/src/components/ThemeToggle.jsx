import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

export const ThemeToggle = () => {
    // Read the current state from the DOM (set by the inline script in index.html)
    const [isDark, setIsDark] = useState(
        () => document.documentElement.classList.contains('dark')
    );

    const toggleTheme = () => {
        const next = !isDark;
        setIsDark(next);
        if (next) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    };

    return (
        <button
            onClick={toggleTheme}
            title={isDark ? 'Passer au thème Clair ☀️' : 'Passer au thème Nuit 🌙'}
            className="flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200 border"
            style={isDark ? {
                background: 'rgba(99, 102, 241, 0.12)', // brand/12
                borderColor: 'rgba(99, 102, 241, 0.25)', // brand/25
                color: '#818CF8', // brand-400
            } : {
                background: '#FFFFFF',
                borderColor: '#E2E8F0', // light-border
                color: '#F59E0B', // Amber for sun
            }}
        >
            {isDark
                ? <Moon  size={16} strokeWidth={2} />
                : <Sun   size={16} strokeWidth={2} />
            }
        </button>
    );
};

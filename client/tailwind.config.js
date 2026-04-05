/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
            },
            colors: {
                // ══════════════════════════════════════════
                // PRIMARY BRAND — Sapphire / Indigo
                // ══════════════════════════════════════════
                brand: {
                    DEFAULT:  '#6366F1', // Primary Indigo
                    50:  '#EEF2FF',
                    100: '#E0E7FF',
                    200: '#C7D2FE',
                    300: '#A5B4FC',
                    400: '#818CF8',
                    500: '#6366F1', // Main
                    600: '#4F46E5',
                    700: '#4338CA',
                    800: '#3730A3',
                    900: '#312E81',
                },

                // ══════════════════════════════════════════
                // ACCENT — Emerald / Teal
                // ══════════════════════════════════════════
                accent: {
                    DEFAULT: '#10B981', // Emerald
                    50:  '#ECFDF5',
                    100: '#D1FAE5',
                    200: '#A7F3D0',
                    300: '#6EE7B7',
                    400: '#34D399',
                    500: '#10B981', // Main
                    600: '#059669',
                    700: '#047857',
                    800: '#065F46',
                    900: '#064E3B',
                },

                // ══════════════════════════════════════════
                // SUCCESS / KITCHEN READY
                // ══════════════════════════════════════════
                success: {
                    DEFAULT: '#10B981',
                    light:   '#34D399',
                    dark:    '#059669',
                },

                // ══════════════════════════════════════════
                // DARK THEME — Slate Surfaces
                // Background layers (darkest → lightest)
                // ══════════════════════════════════════════
                dark: {
                    950: '#020617', // Deepest
                    900: '#0F172A', // Main dark bg
                    800: '#1E293B', // Surfaces / Cards
                    750: '#253347', // Hover surfaces
                    700: '#334155', // Input backgrounds / borders
                    600: '#475569', // Muted borders
                    500: '#64748B', // Muted icons
                    400: '#94A3B8', // Unfocused text
                    300: '#CBD5E1', // Subtle text
                },

                // ══════════════════════════════════════════
                // LIGHT THEME — Minimalist Clean
                // ══════════════════════════════════════════
                light: {
                    bg:      '#F8FAFC',
                    surface: '#FFFFFF',
                    card:    '#F1F5F9',
                    border:  '#E2E8F0',
                    muted:   '#64748B',
                    text:    '#0F172A',
                },

                // ══════════════════════════════════════════
                // STATUS COLORS
                // ══════════════════════════════════════════
                status: {
                    danger:  '#EF4444', // Red for delete/cancel
                    warning: '#F59E0B', // Amber for takeaway/pending
                    info:    '#3B82F6', // Blue
                },

                // Legacy aliases to prevent breakage
                primary: {
                    DEFAULT: '#6366F1',
                    500: '#6366F1',
                    600: '#4F46E5',
                },
                gold: {
                    DEFAULT: '#F59E0B',
                }
            },

            borderColor: theme => ({
                ...theme('colors'),
                DEFAULT: '#334155',
            }),

            animation: {
                'fade-in':   'fadeIn 0.25s ease-out',
                'slide-up':  'slideUp 0.3s ease-out',
                'pulse-slow': 'pulse 3s ease-in-out infinite',
                'glow':      'glow 2s ease-in-out infinite alternate',
            },

            keyframes: {
                fadeIn: {
                    '0%':   { opacity: '0', transform: 'translateY(4px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                slideUp: {
                    '0%':   { transform: 'translateY(12px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                glow: {
                    '0%':   { boxShadow: '0 0 5px rgba(99, 102, 241, 0.3)' },
                    '100%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.7)' },
                },
            },

            boxShadow: {
                'brand': '0 4px 20px rgba(99, 102, 241, 0.35)',
                'accent': '0 4px 20px rgba(16, 185, 129, 0.35)',
                'card':  '0 4px 24px rgba(0, 0, 0, 0.1)',
                'sidebar': '4px 0 24px rgba(0, 0, 0, 0.2)',
            },
        },
    },
    plugins: [],
};

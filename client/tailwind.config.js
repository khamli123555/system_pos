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
                sans: ['Outfit', 'Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
                serif: ['Cinzel', 'Playfair Display', 'Georgia', 'ui-serif', 'serif'],
            },
            colors: {
<<<<<<< HEAD
                brand: {
                    DEFAULT: 'var(--color-primary)',
                },
                accent: {
                    DEFAULT: 'var(--color-accent)',
=======
                clair: {
                    dark: '#0f172a', // Clean slate-900 for modern contrast
                    orange: '#007A53', // Re-mapped to Emerald Green
                    cream: '#ffffff', // Pure White
                    border: '#e2e8f0', // Clean Slate border
                    card: '#ffffff',
                },
                primary: {
                    DEFAULT: '#005CA9', // Mediterranean Tetouan Blue
                    50: '#f0f7fc',
                    100: '#e0eff9',
                    200: '#b9dbf2',
                    300: '#7cc0e9',
                    400: '#389fda',
                    500: '#005CA9', // Tetouan Blue
                    600: '#004a8a',
                    700: '#003b70',
                    800: '#00335c',
                    900: '#052240',
                    950: '#021226',
                },
                accent: {
                    DEFAULT: '#007A53', // Emerald Green Accent
                    50: '#f0faf6',
                    100: '#daf3e8',
                    200: '#b7e7d2',
                    300: '#84d4b3',
                    400: '#4dbb8f',
                    500: '#007A53', // Emerald Green
                    600: '#006241',
                    700: '#004e34',
                    800: '#00402b',
                    900: '#003423',
                    950: '#001d13',
                },
                emerald: {
                    DEFAULT: '#007A53',
                    50: '#f0faf6',
                    100: '#daf3e8',
                    200: '#b7e7d2',
                    300: '#84d4b3',
                    400: '#4dbb8f',
                    500: '#007A53',
                    600: '#006241',
                    700: '#004e34',
                    800: '#00402b',
                    900: '#003423',
                    950: '#001d13',
>>>>>>> fec5016
                },
                surface: {
                    DEFAULT: 'var(--color-surface)',
                },
                highlight: {
                    DEFAULT: 'var(--color-highlight)',
                },
                success: {
                    DEFAULT: 'var(--color-success)',
                },
                warning: {
                    DEFAULT: 'var(--color-warning)',
                },
                danger: {
                    DEFAULT: 'var(--color-danger)',
                },
                neutral: {
                    DEFAULT: 'var(--color-neutral)',
                },
                muted: {
                    DEFAULT: 'var(--color-muted)',
                },
                white: {
                    DEFAULT: 'var(--color-white)',
                },
                // Backwards compatibility for existing UI during migration
                dark: {
<<<<<<< HEAD
                    900: '#1A1A2E',
                    800: '#16213E',
                    700: '#0F3460',
                    600: '#334155',
                    500: '#64748B',
                    400: '#94A3B8',
                },
                status: {
                    danger: '#E74C3C',
                    warning: '#F39C12',
                    info: '#3B82F6',
=======
                    800: '#1e293b', // Modern Slate Dark Mode
                    900: '#0f172a',
                    950: '#020617',
                },
                // Explicit text color
                text: {
                    main: '#f8fafc',
                },
                // Explicit border color
                border: {
                    DEFAULT: '#e2e8f0',
>>>>>>> fec5016
                }
            },

            borderColor: theme => ({
                ...theme('colors'),
<<<<<<< HEAD
                DEFAULT: 'var(--color-highlight)',
            }),

=======
                DEFAULT: '#e2e8f0',
            }),
            extend: {
                textColor: {
                    DEFAULT: '#0f172a',
                }
            },
>>>>>>> fec5016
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
                    '0%':   { boxShadow: '0 0 5px rgba(233, 69, 96, 0.3)' },
                    '100%': { boxShadow: '0 0 20px rgba(233, 69, 96, 0.7)' },
                },
            },

            boxShadow: {
                'brand': '0 4px 20px rgba(26, 26, 46, 0.35)',
                'accent': '0 4px 20px rgba(233, 69, 96, 0.35)',
                'card':  '0 4px 24px rgba(0, 0, 0, 0.2)',
                'sidebar': '4px 0 24px rgba(0, 0, 0, 0.4)',
            },
        },
    },
    plugins: [],
};

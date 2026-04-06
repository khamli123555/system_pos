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
                brand: {
                    DEFAULT: 'var(--color-primary)',
                },
                accent: {
                    DEFAULT: 'var(--color-accent)',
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
                }
            },

            borderColor: theme => ({
                ...theme('colors'),
                DEFAULT: 'var(--color-highlight)',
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

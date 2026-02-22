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
                clair: {
                    dark: '#2E2626',
                    orange: '#ED7C02',
                    cream: '#FFF1D6',
                    border: '#ebd9c3', // For lines, borders
                    card: '#fff7eb', // slightly off-cream for components
                },
                primary: {
                    DEFAULT: '#10B981', // User Primary
                    50: '#ecfdf5',
                    100: '#d1fae5',
                    200: '#a7f3d0',
                    300: '#6ee7b7',
                    400: '#34d399',
                    500: '#10B981', // MATCH
                    600: '#059669',
                    700: '#047857',
                    800: '#065f46',
                    900: '#064e3b',
                    950: '#022c22',
                },
                accent: {
                    DEFAULT: '#F59E0B', // User Accent
                    50: '#fffbeb',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#F59E0B', // MATCH
                    600: '#d97706',
                    700: '#b45309',
                    800: '#92400e',
                    900: '#78350f',
                    950: '#451a03',
                },
                dark: {
                    800: '#1F2937', // User Borders (mapped to 800 for convenience or use strict borders)
                    900: '#020617', // User Cards
                    950: '#0F172A', // User Background
                },
                // Explicit text color for good measure if needed, though usually gray-200
                text: {
                    main: '#E5E7EB',
                },
                // Explicit border color
                border: {
                    DEFAULT: '#1F2937',
                }
            },
            borderColor: theme => ({
                ...theme('colors'),
                DEFAULT: '#1F2937', // User Borders
            }),
            extend: {
                textColor: {
                    DEFAULT: '#E5E7EB', // User Text
                }
            },
            animation: {
                'fade-in': 'fadeIn 0.3s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
            }
        },
    },
    plugins: [],
};

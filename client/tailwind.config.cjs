/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./src/**/*.{js,jsx,ts,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
                serif: ['"Cormorant Garamond"', 'Georgia', 'ui-serif', 'serif'],
            },
            colors: {
                clair: {
                    dark: '#141413',
                    orange: '#D97706', // Warm Saffron Gold
                    cream: '#F7F5F0', // Warm Alabaster
                    border: '#E6E2D8',
                    card: '#FFFFFF',
                },
                primary: {
                    DEFAULT: '#005CA9',
                    50: '#f0f7fc',
                    100: '#e0eff9',
                    200: '#b9dbf2',
                    300: '#7cc0e9',
                    400: '#389fda',
                    500: '#005CA9',
                    600: '#004a8a',
                    700: '#003b70',
                    800: '#00335c',
                    900: '#052240',
                    950: '#021226',
                },
                accent: {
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
                },
                saffron: {
                    DEFAULT: '#D97706',
                    400: '#FBBF24',
                    500: '#F59E0B',
                    600: '#D97706',
                },
                dark: {
                    700: '#1C1F26',
                    800: '#14161B',
                    900: '#0F1115',
                    950: '#0B0C0E',
                },
                text: {
                    main: '#F4F3EF',
                },
                border: {
                    DEFAULT: '#E6E2D8',
                }
            },
            animation: {
                'fade-in': 'fadeIn 0.25s ease-out',
                'slide-up': 'slideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(12px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
            }
        },
    },
    plugins: [],
};

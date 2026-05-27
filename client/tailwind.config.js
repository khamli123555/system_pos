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
                },
                dark: {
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
                }
            },
            borderColor: theme => ({
                ...theme('colors'),
                DEFAULT: '#e2e8f0',
            }),
            extend: {
                textColor: {
                    DEFAULT: '#0f172a',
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

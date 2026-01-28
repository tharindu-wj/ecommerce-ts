/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Brand Colors
                primary: {
                    DEFAULT: '#111827', // Deep Ink
                    foreground: '#FFFFFF',
                },
                accent: {
                    DEFAULT: '#15803D', // Sage (Option A)
                    foreground: '#FFFFFF',
                },
                // Semantic Colors
                success: '#16A34A',
                warning: '#D97706',
                error: '#DC2626',
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            borderRadius: {
                card: '16px',
                button: '12px',
                input: '10px',
            }
        },
    },
    plugins: [],
}

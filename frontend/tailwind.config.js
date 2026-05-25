/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ocean: { 600: '#0369a1', 700: '#0284c7', 950: '#0c1a40' },
        sand:  { 100: '#fef3c7', 200: '#fde68a' },
        coral: { 400: '#fb7185', 500: '#f43f5e' },
        primary: "#0A7EA4",
        secondary: "#D97706",
        success: "#16A34A",
        surface: "#FAFAF7",
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans:    ['Outfit', 'sans-serif'],
      },
      animation: {
        'wave':     'wave 14s linear infinite',
        'float':    'float 5s ease-in-out infinite',
        'sun':      'sun-pulse 3s ease-in-out infinite',
        'spin-slow':'spin 8s linear infinite',
      },
    },
  },
  plugins: [],
};

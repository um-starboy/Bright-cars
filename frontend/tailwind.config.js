/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#0a0a0b',
          900: '#111113',
          800: '#1a1a1d',
          700: '#242427',
          600: '#333336',
        },
        gold: {
          400: '#e8c874',
          500: '#d4af37',
          600: '#b8952e',
          700: '#8f7324',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #e8c874 0%, #d4af37 50%, #b8952e 100%)',
      },
    },
  },
  plugins: [],
};

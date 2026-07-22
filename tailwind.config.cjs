/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f3ff',
          100: '#e1e8ff',
          200: '#c7d5ff',
          300: '#9fb5ff',
          400: '#6d8aff',
          500: '#3d5cff',
          600: '#253bff',
          700: '#1524e6',
          800: '#121cb8',
          900: '#141c91',
        },
        dark: {
          50: '#a3a3c2',
          100: '#52527a',
          200: '#2e2e4a',
          300: '#1f1f33',
          400: '#151522',
          500: '#0d0d16',
          600: '#06060a',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        accent: '0 0 20px 2px rgba(61, 92, 255, 0.25)',
      },
      backdropFilter: {
        blur: 'blur(12px)',
      }
    },
  },
  plugins: [],
}

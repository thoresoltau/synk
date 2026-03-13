/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // darkMode via html[class] – wir nutzen 'media' da wir immer dark sind
  darkMode: 'media',
  theme: {
    extend: {
      screens: {
        '3xl': '1920px', // UWQHD / Ultrawide
      },
      colors: {
        // Primäre Akzentfarbe (lila/violet) – "Tinte"
        ink: {
          50:  '#f5f0ff',
          100: '#ede5ff',
          200: '#d4bfff',
          300: '#b899ff',
          400: '#9b6dff',
          500: '#7c3aed',
          600: '#6d28d9',
          700: '#5b21b6',
          800: '#4c1d95',
          900: '#2e1065',
          950: '#1a0840',
        },
        // Body-Map Hintergrund (bewusst hell für SVG-Usability)
        'body-map': {
          bg:     '#f5f3f0',
          border: '#d6d3ce',
        },
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
      },
      boxShadow: {
        'ink': '0 4px 24px -4px rgba(109, 40, 217, 0.35)',
        'card': '0 1px 3px 0 rgba(0,0,0,0.4), 0 1px 2px -1px rgba(0,0,0,0.4)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}


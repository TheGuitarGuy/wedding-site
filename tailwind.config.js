import defaultTheme from 'tailwindcss/defaultTheme'
import plugin from 'tailwindcss/plugin'

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    // xs (larger phones) has to come before sm so sm and up still win.
    screens: { xs: '400px', ...defaultTheme.screens },
    extend: {
      // Colors come from CSS variables in index.css so dark mode can swap the whole palette at once
      colors: {
        sea: {
          50: 'rgb(var(--sea-50) / <alpha-value>)',
          100: 'rgb(var(--sea-100) / <alpha-value>)',
          200: 'rgb(var(--sea-200) / <alpha-value>)',
          300: 'rgb(var(--sea-300) / <alpha-value>)',
          400: 'rgb(var(--sea-400) / <alpha-value>)',
          500: 'rgb(var(--sea-500) / <alpha-value>)',
          600: 'rgb(var(--sea-600) / <alpha-value>)',
          700: 'rgb(var(--sea-700) / <alpha-value>)',
          800: 'rgb(var(--sea-800) / <alpha-value>)',
          900: 'rgb(var(--sea-900) / <alpha-value>)',
        },
        sand: {
          50: 'rgb(var(--sand-50) / <alpha-value>)',
          100: 'rgb(var(--sand-100) / <alpha-value>)',
          200: 'rgb(var(--sand-200) / <alpha-value>)',
        },
        gold: {
          300: 'rgb(var(--gold-300) / <alpha-value>)',
          400: 'rgb(var(--gold-400) / <alpha-value>)',
          500: 'rgb(var(--gold-500) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['Parisienne', 'cursive'],
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.7s ease forwards',
        'spin-slow': 'spin 5s linear infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [
    // short: phones with very little height (e.g. the original SE with Safari's bars showing); see src/screenHeight.js
    plugin(({ addVariant }) => addVariant('short', '.screen-short &')),
  ],
}

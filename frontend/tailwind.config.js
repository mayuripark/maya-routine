/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Light theme
        'light-bg': '#f5f5f7',
        'light-card': '#ffffff',
        'light-text': '#1d1d1f',
        'light-accent': '#007aff',

        // Dark theme
        'dark-bg': '#1a1a1e',
        'dark-card': '#2c2c30',
        'dark-text': '#f5f5f7',
        'dark-accent': '#0a84ff',

        // Blue theme
        'blue-bg': '#e3f2fd',
        'blue-card': '#bbdefb',
        'blue-text': '#0d47a1',
        'blue-accent': '#2196f3',

        // Pink theme
        'pink-bg': '#fce4ec',
        'pink-card': '#f8bbd0',
        'pink-text': '#880e4f',
        'pink-accent': '#e91e63',
      },
      boxShadow: {
        'neumorphic-light': '8px 8px 16px #d1d1d3, -8px -8px 16px #ffffff',
        'neumorphic-dark': '8px 8px 16px #151518, -8px -8px 16px #1f1f23',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}

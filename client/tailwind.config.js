/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#000000',
        burgundy: {
          DEFAULT: '#6D001A',
          light: '#9E0B2D',
          glow: '#C81E4A',
          soft: '#F4B8C4',
          dark: '#3D000F',
        },
        silk: '#FFFFFF',
      },
      fontFamily: {
        heading: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        burgundy: '0 0 42px -8px rgba(109, 0, 26, 0.75)',
        'burgundy-lg': '0 22px 55px -12px rgba(109, 0, 26, 0.65), 0 0 28px rgba(200, 30, 74, 0.25)',
        gloss: 'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 20px 50px -15px rgba(0, 0, 0, 0.9)',
      },
    },
  },
  plugins: [],
};

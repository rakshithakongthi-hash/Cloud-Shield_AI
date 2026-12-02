/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050814',
          900: '#0A0F1F',
          850: '#0E152B',
          800: '#131C36',
          700: '#1C2747',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-blue': '0 0 24px -4px rgba(59, 130, 246, 0.25)',
        'glow-purple': '0 0 24px -4px rgba(139, 92, 246, 0.25)',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#1565C0',
        'secondary': '#42A5F5',
        'background': '#FFFFFF',
        'text-main': '#1E1E1E',
        'hover-blue': '#0D47A1',
        'navy-black': '#FFFFFF',
        'industrial': {
          black: '#FFFFFF',
          dark: '#F1F5F9',
          gray: '#1E1E1E',
          light: '#64748B',
          steel: '#42A5F5',
          accent: '#1565C0',
          accentDark: '#0D47A1',
        },
        'industrial-accent': '#1565C0',
        'industrial-accentDark': '#0D47A1',
        'industrial-red': '#1565C0', // Mapping to primary royal blue
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}

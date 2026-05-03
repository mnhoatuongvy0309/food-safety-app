/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        orange: {
          50: '#fff7f0',
          100: '#ffe4cc',
          200: '#ffd0a3',
          300: '#ffb87a',
          400: '#ffa051',
          500: '#ff8c00',
          600: '#ff7700',
          700: '#e66b00',
          800: '#cc5a00',
          900: '#994200',
        },
      },
      fontFamily: {
        sans: ['"Segoe UI"', 'Tahoma', 'Geneva', 'Verdana', 'sans-serif'],
        display: ['"Poppins"', 'sans-serif'],
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(255, 140, 0, 0.05)',
        'md': '0 4px 6px -1px rgba(255, 140, 0, 0.1)',
        'lg': '0 10px 15px -3px rgba(255, 140, 0, 0.1)',
      },
      animation: {
        'pulse-soft': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

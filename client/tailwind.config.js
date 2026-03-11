/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        'Sofia Pro': ['Sofia Pro', 'sans-serif'],
      },
      fontSize: {
        'xxs': '0.625rem',
      },
      colors: {
        blackish: '#1f2937',
        primary: {
          50: '#edecf3',
          100: '#eee3ff',
          600: '#8054c7',
          700: '#5a3696'
        },
        secondary: {
          600: '#63d838'
        }
      }
    },
  },
  plugins: [],
};

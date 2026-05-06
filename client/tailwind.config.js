/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0D1B2A',
          50: '#e8edf2',
          100: '#c5d0dc',
          200: '#9eb0c3',
          300: '#7691aa',
          400: '#577b96',
          500: '#3a6685',
          600: '#2e5270',
          700: '#1f3c56',
          800: '#122840',
          900: '#0D1B2A',
        },
        yellow: {
          DEFAULT: '#FFD60A',
          50: '#fffde7',
          100: '#fff9c4',
          200: '#fff59d',
          300: '#fff176',
          400: '#ffee58',
          500: '#FFD60A',
          600: '#fdd835',
          700: '#f9a825',
          800: '#f57f17',
          900: '#e65100',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

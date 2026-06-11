/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{jsx,js}'],
  safelist: [
    'bg-sky-100', 'text-sky-700',
    'bg-orange-100', 'text-orange-700',
    'bg-teal-100', 'text-teal-700',
    'bg-red-100', 'text-red-700',
    'bg-yellow-100', 'text-yellow-700',
    'bg-purple-100', 'text-purple-700',
    'bg-green-100', 'text-green-700',
    'bg-pink-100', 'text-pink-700',
  ],
  theme: {
    extend: {
      colors: {
        coral:  '#FF6B6B',
        peach:  '#FFB347',
        teal:   '#4ECDC4',
        sky:    '#45B7D1',
        yellow: '#FFE66D',
        cream:  '#FFFAF5',
      },
      fontFamily: {
        sans: ['Nunito', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        card:  '0 4px 20px rgba(0,0,0,0.07)',
        sheet: '0 -8px 40px rgba(0,0,0,0.14)',
      },
    },
  },
  plugins: [],
}

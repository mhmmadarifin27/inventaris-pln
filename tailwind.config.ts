import type { Config } from 'tailwindcss';

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.{js,ts}',
    './utils/**/*.{js,ts}',
    './app.vue',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        pln: {
          blue: '#0066B3',
          'blue-dark': '#004A84',
          'blue-light': '#EBF5FC',
          navy: '#002B5B',
          cyan: '#00AEEF',
          yellow: '#FFD100',
          'yellow-soft': '#FFFBEB',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.05), 0 4px 16px -4px rgba(0, 43, 91, 0.06)',
        'card-hover': '0 4px 20px -4px rgba(0, 102, 179, 0.14)',
      },
    },
  },
  plugins: [],
};

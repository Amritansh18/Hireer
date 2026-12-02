export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Schibsted Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      colors: {
        ink: '#14181f',
        teal: { DEFAULT: '#0b7a75', dark: '#08605c', soft: '#e3f2f1' },
        paper: '#f5f7f8',
      },
    },
  },
  plugins: [],
};

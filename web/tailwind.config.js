export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      colors: {
        primary: { DEFAULT: '#106655', dark: '#0B4D40', light: '#E4F4EC' },
        ink: { DEFAULT: '#162E2A', muted: '#4D645F' },
        line: '#D5E1DA',
        canvas: '#F6F7F2',
        success: '#16A34A',
        warning: '#F59E0B',
        danger: '#DC2626',
      },
      borderRadius: { card: '16px', xl2: '16px' },
      boxShadow: { card: '0 1px 3px rgba(15,23,42,.06), 0 1px 2px rgba(15,23,42,.04)' },
    },
  },
  plugins: [],
};

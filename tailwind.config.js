/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#060814',
        card: '#0d1117',
        border: '#1e2433',
        accent: '#58a6ff',
        'accent-dim': '#1f3a5f',
        muted: '#8b949e',
        score: '#f0883e',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Noto Sans SC"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

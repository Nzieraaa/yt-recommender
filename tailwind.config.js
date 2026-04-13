/** @type {import('tailwindcss').Config} */
export default {
  // We use Tailwind via CDN in this project (tailwind.config is for reference/tooling)
  content: [
    './index.html',
    './src/**/*.{js,ts}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#0F0F0F',
          card: '#1A1A1A',
          elevated: '#272727',
        },
        border: { DEFAULT: '#3F3F3F' },
        text: {
          primary: '#FFFFFF',
          secondary: '#AAAAAA',
          muted: '#717171',
        },
        accent: {
          purple: '#8B5CF6',
          cyan: '#06B6D4',
        },
      },
    },
  },
  plugins: [],
};

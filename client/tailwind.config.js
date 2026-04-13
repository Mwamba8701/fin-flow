/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        shell: '#09111f',
        panel: '#111b2e',
        panelAlt: '#172339',
        accent: '#35d6a0',
        accentSoft: '#163a34',
        line: '#27344d',
        muted: '#8fa3bf',
        danger: '#ff6b6b',
        warning: '#ffb84d',
      },
      boxShadow: {
        glow: '0 20px 45px rgba(0, 0, 0, 0.35)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(143, 163, 191, 0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(143, 163, 191, 0.06) 1px, transparent 1px)',
      },
      fontFamily: {
        sans: ['Space Grotesk', 'ui-sans-serif', 'system-ui'],
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        onsen: {
          steam: '#e8f1f5',
          water: '#7ec4cf',
          deep: '#3a8a99',
          stone: '#6b5b4f',
          moss: '#8aab6d',
          yuzu: '#f4c95d',
          sunset: '#f6a96b',
          night: '#1a2738',
        },
        capybro: {
          fur: '#a87b56',
          furDark: '#7e5a3d',
          nose: '#3a2a20',
          blush: '#f4a6a0',
        },
      },
      fontFamily: {
        display: ['"Fredoka"', 'system-ui', 'sans-serif'],
        body: ['"Nunito"', 'system-ui', 'sans-serif'],
      },
      animation: {
        bob: 'bob 4s ease-in-out infinite',
        bobSlow: 'bob 6s ease-in-out infinite',
        steam: 'steam 6s ease-in-out infinite',
        blink: 'blink 5s ease-in-out infinite',
        drift: 'drift 9s ease-in-out infinite',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        steam: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '0.0' },
          '20%': { opacity: '0.6' },
          '100%': { transform: 'translateY(-80px) scale(1.4)', opacity: '0' },
        },
        blink: {
          '0%, 92%, 100%': { transform: 'scaleY(1)' },
          '95%': { transform: 'scaleY(0.1)' },
        },
        drift: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(14px)' },
        },
      },
    },
  },
  plugins: [],
};

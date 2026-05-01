import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        soft: '0 22px 70px rgba(24, 24, 27, 0.12)',
        player: '0 -18px 50px rgba(24, 24, 27, 0.12)',
      },
    },
  },
  plugins: [],
} satisfies Config;

import type { Config } from 'tailwindcss';

// SGTrader wears a dark financial terminal look. The greens and reds carry the
// only real signal on the screen, gains and losses, so they are kept vivid
// while everything around them stays quiet. Colours live here and in the CSS
// variables in app/globals.css so each shade has a single source of truth.
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0D1117',
        surface: '#161B22',
        border: '#30363D',
        ink: '#E6EDF3',
        muted: '#8B949E',
        positive: '#3FB950',
        negative: '#F85149',
        neutral: '#8B949E',
        primary: '#58A6FF',
        // Market accents.
        sgx: '#E8A838',
        us: '#58A6FF',
        crypto: '#F7931A',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;

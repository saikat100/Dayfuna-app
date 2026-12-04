const plugin = require('tailwindcss/plugin');
const { scales, light, dark, paper, ink } = require('./src/theme/palette');

/** `textMuted` -> `fg-muted`, `textOnPrimary` -> `on-primary`, `surfaceMuted` -> `surface-muted`. */
const toName = key =>
  key
    .replace(/^textOn/, 'on')
    .replace(/^text/, 'fg')
    .replace(/([A-Z])/g, m => `-${m.toLowerCase()}`);

const semantic = {};
const lightVars = {};
const darkVars = {};
Object.keys(light).forEach(key => {
  const name = toName(key);
  semantic[name] = `var(--color-${name})`;
  lightVars[`--color-${name}`] = light[key];
  darkVars[`--color-${name}`] = dark[key];
});

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'media',
  theme: {
    extend: {
      colors: {
        ...semantic,
        teal: scales.teal,
        marigold: scales.marigold,
        magenta: scales.magenta,
        parrot: scales.parrot,
        vermilion: scales.vermilion,
        slate: scales.slate,
        paper,
        ink,
      },
      // One family name per weight: React Native cannot synthesise weights
      // for custom fonts. Same names as src/theme/tokens.ts `fonts`.
      fontFamily: {
        body: ['Figtree-Regular'],
        'body-medium': ['Figtree-Medium'],
        'body-semibold': ['Figtree-SemiBold'],
        'body-bold': ['Figtree-Bold'],
        'body-extrabold': ['Figtree-ExtraBold'],
        'display-semibold': ['BricolageGrotesque-SemiBold'],
        'display-bold': ['BricolageGrotesque-Bold'],
        'display-extrabold': ['BricolageGrotesque-ExtraBold'],
      },
      borderRadius: {
        sm: '6px',
        md: '8px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': lightVars,
        '@media (prefers-color-scheme: dark)': { ':root': darkVars },
      });
    }),
  ],
};

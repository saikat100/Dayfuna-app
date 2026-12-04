/**
 * Single source of truth for Dayfuna colours. Plain CommonJS so that
 * tailwind.config.js (which Node loads directly) and TypeScript (src/theme)
 * read the exact same values. Mirrors DayfunaFrontend/src/index.css:
 * deep teal = structure, marigold = primary action, magenta = accent,
 * parrot green = success, vermilion = danger, warm paper + teal-tinted neutrals.
 */

const teal = {
  50: '#e8f6f4',
  100: '#c9ebe6',
  200: '#9fd9d1',
  300: '#66c0b6',
  400: '#34a498',
  500: '#1b8a7f',
  600: '#0f6f68',
  700: '#0b5a55',
  800: '#084643',
  900: '#063533',
  950: '#04282a',
};

const marigold = {
  50: '#fff8e1',
  100: '#ffecb3',
  200: '#ffdf80',
  300: '#ffd04d',
  400: '#ffc21a',
  500: '#f5a800',
  600: '#d98e00',
  700: '#b36f00',
  800: '#8a5400',
  900: '#5e3900',
};

const magenta = {
  950: '#330519',
  50: '#fdeaf4',
  100: '#fbcfe5',
  200: '#f7a1cb',
  300: '#f06eac',
  400: '#e63d90',
  500: '#d4146e',
  600: '#b30f5c',
  700: '#8f0c4a',
  800: '#6d0938',
  900: '#4d0728',
};

const parrot = {
  50: '#eefbe9',
  100: '#d6f5cb',
  200: '#aeea99',
  300: '#86dc6b',
  400: '#5fd04a',
  500: '#3db52e',
  600: '#2a9420',
  700: '#1f7219',
  800: '#195a16',
  900: '#124512',
};

const vermilion = {
  50: '#fff1ee',
  100: '#ffddd6',
  200: '#ffbcae',
  300: '#fb927d',
  400: '#f06a50',
  500: '#e24a2e',
  600: '#c93a20',
  700: '#a52c17',
  800: '#84251a',
  900: '#6b2218',
};

const slate = {
  50: '#f4f8f7',
  100: '#e8efee',
  200: '#d3dedd',
  300: '#b4c5c4',
  400: '#809898',
  500: '#5a7373',
  600: '#435959',
  700: '#304444',
  800: '#1f3333',
  900: '#112627',
  950: '#091a1b',
};

const paper = '#f7f3e8';
const ink = '#0d2b2c';

/**
 * Semantic tokens. Screens must use these, never raw hex.
 * Every foreground/background pair is checked for WCAG AA in
 * src/theme/__tests__/contrast.test.ts.
 */
const light = {
  background: paper,
  surface: '#ffffff',
  surfaceMuted: slate[50],
  surfaceSunken: slate[100],
  border: slate[200],
  borderStrong: slate[300],
  text: ink,
  textMuted: slate[600],
  textSubtle: slate[500],
  textInverse: '#ffffff',
  textOnPrimary: '#ffffff',
  textOnAction: teal[950],
  primary: teal[600],
  primaryPressed: teal[700],
  primarySoft: teal[50],
  textOnPrimarySoft: teal[800],
  action: marigold[400],
  actionPressed: marigold[500],
  actionSoft: marigold[50],
  textOnActionSoft: marigold[900],
  accent: magenta[500],
  textOnAccent: '#ffffff',
  accentSoft: magenta[50],
  textOnAccentSoft: magenta[700],
  success: parrot[700],
  successSoft: parrot[50],
  textOnSuccessSoft: parrot[800],
  warning: marigold[700],
  warningSoft: marigold[100],
  textOnWarningSoft: marigold[900],
  danger: vermilion[600],
  dangerPressed: vermilion[700],
  dangerSoft: vermilion[50],
  textOnDangerSoft: vermilion[800],
  info: teal[600],
  infoSoft: teal[50],
  textOnInfoSoft: teal[800],
  focus: magenta[500],
  overlay: 'rgba(4, 40, 42, 0.55)',
  skeleton: slate[100],
  skeletonHighlight: slate[50],
  tabBar: '#ffffff',
  tabIconInactive: slate[500],
  header: paper,
};

const dark = {
  background: slate[950],
  surface: slate[900],
  surfaceMuted: slate[800],
  surfaceSunken: '#06100f',
  border: slate[700],
  borderStrong: slate[600],
  text: '#f1f6f5',
  textMuted: slate[300],
  textSubtle: slate[400],
  textInverse: ink,
  textOnPrimary: teal[950],
  textOnAction: teal[950],
  primary: teal[300],
  primaryPressed: teal[200],
  primarySoft: teal[900],
  textOnPrimarySoft: teal[100],
  action: marigold[400],
  actionPressed: marigold[300],
  actionSoft: '#3a2a05',
  textOnActionSoft: marigold[200],
  accent: magenta[300],
  textOnAccent: magenta[950],
  accentSoft: '#3a0f27',
  textOnAccentSoft: magenta[100],
  success: parrot[300],
  successSoft: '#12301a',
  textOnSuccessSoft: parrot[200],
  warning: marigold[300],
  warningSoft: '#3a2a05',
  textOnWarningSoft: marigold[200],
  danger: vermilion[300],
  dangerPressed: vermilion[200],
  dangerSoft: '#3d1912',
  textOnDangerSoft: vermilion[200],
  info: teal[300],
  infoSoft: teal[900],
  textOnInfoSoft: teal[100],
  focus: magenta[300],
  overlay: 'rgba(0, 0, 0, 0.65)',
  skeleton: slate[800],
  skeletonHighlight: slate[700],
  tabBar: slate[900],
  tabIconInactive: slate[400],
  header: slate[950],
};

module.exports = {
  scales: { teal, marigold, magenta, parrot, vermilion, slate },
  paper,
  ink,
  light,
  dark,
};

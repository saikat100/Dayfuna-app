import { dark, light } from '../palette';
import { fontFor, textStyleFor, typeScale } from '../tokens';

function luminance(hex: string): number {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type Tokens = typeof light;
// [foreground token, background token, minimum ratio]
const PAIRS: Array<[keyof Tokens, keyof Tokens, number]> = [
  ['text', 'background', 7],
  ['text', 'surface', 7],
  ['textMuted', 'background', 4.5],
  ['textMuted', 'surface', 4.5],
  ['textSubtle', 'surface', 4.5],
  ['textSubtle', 'background', 4.5],
  ['textOnPrimary', 'primary', 4.5],
  ['textOnPrimary', 'primaryPressed', 4.5],
  ['textOnAction', 'action', 4.5],
  ['textOnAction', 'actionPressed', 4.5],
  ['textOnAccent', 'accent', 4.5],
  ['textInverse', 'danger', 4.5],
  ['primary', 'background', 4.5],
  ['primary', 'surface', 4.5],
  ['danger', 'surface', 4.5],
  ['danger', 'background', 4.5],
  ['textOnPrimarySoft', 'primarySoft', 4.5],
  ['textOnActionSoft', 'actionSoft', 4.5],
  ['textOnAccentSoft', 'accentSoft', 4.5],
  ['textOnSuccessSoft', 'successSoft', 4.5],
  ['textOnWarningSoft', 'warningSoft', 4.5],
  ['textOnDangerSoft', 'dangerSoft', 4.5],
  ['textOnInfoSoft', 'infoSoft', 4.5],
  ['tabIconInactive', 'tabBar', 3],
  ['borderStrong', 'surface', 1.5],
];

describe.each([
  ['light', light],
  ['dark', dark],
])('%s palette contrast (WCAG AA)', (_name, tokens) => {
  it.each(PAIRS)('%s on %s is at least %s:1', (fg, bg, min) => {
    expect(ratio(tokens[fg], tokens[bg])).toBeGreaterThanOrEqual(min);
  });
});

describe('palette parity', () => {
  it('defines the same tokens in light and dark', () => {
    expect(Object.keys(dark).sort()).toEqual(Object.keys(light).sort());
  });
});

describe('type scale', () => {
  it('never goes below 12pt and keeps line heights open', () => {
    Object.values(typeScale).forEach(v => {
      expect(v.fontSize).toBeGreaterThanOrEqual(12);
      expect(v.lineHeight).toBeGreaterThan(v.fontSize);
    });
    expect(typeScale.body.fontSize).toBeGreaterThanOrEqual(16);
  });
  it('maps every weight to a bundled font file name', () => {
    expect(fontFor('body', 'regular')).toBe('Figtree-Regular');
    expect(fontFor('body', 'bold')).toBe('Figtree-Bold');
    expect(fontFor('display', 'extrabold')).toBe('BricolageGrotesque-ExtraBold');
    expect(textStyleFor('title').fontFamily).toBe('BricolageGrotesque-Bold');
    expect(textStyleFor('body', 'medium').fontFamily).toBe('Figtree-Medium');
  });
});

import { Platform, type TextStyle, type ViewStyle } from 'react-native';
import { scales } from './palette';

/** 4pt grid. Keys match Tailwind spacing steps, so `p-4` === `spacing[4]` === 16. */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  10: 40,
  12: 48,
  14: 56,
  16: 64,
} as const;

export const radius = {
  none: 0,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  '3xl': 28,
  full: 9999,
} as const;

/** Minimum touch target: 44pt on iOS, 48dp on Android. */
export const MIN_TOUCH = Platform.OS === 'ios' ? 44 : 48;

/** Default screen gutter. */
export const GUTTER = 16;

/** Content max width on tablets. */
export const MAX_CONTENT_WIDTH = 720;

// ─── Fonts ───────────────────────────────────────────────────────────────────
// Static TTFs bundled in ios/Dayfuna/Fonts and android/app/src/main/assets/fonts.
// The file name equals the PostScript name, so one string resolves on both
// platforms. RN needs one family name per weight; never rely on fontWeight with
// these families.

export const fonts = {
  body: 'Figtree-Regular',
  bodyMedium: 'Figtree-Medium',
  bodySemibold: 'Figtree-SemiBold',
  bodyBold: 'Figtree-Bold',
  bodyExtrabold: 'Figtree-ExtraBold',
  displaySemibold: 'BricolageGrotesque-SemiBold',
  displayBold: 'BricolageGrotesque-Bold',
  displayExtrabold: 'BricolageGrotesque-ExtraBold',
} as const;

export type FontKey = keyof typeof fonts;
export type FontWeightName = 'regular' | 'medium' | 'semibold' | 'bold' | 'extrabold';
export type FontFamilyName = 'body' | 'display';

const familyWeightMap: Record<FontFamilyName, Record<FontWeightName, string>> = {
  body: {
    regular: fonts.body,
    medium: fonts.bodyMedium,
    semibold: fonts.bodySemibold,
    bold: fonts.bodyBold,
    extrabold: fonts.bodyExtrabold,
  },
  display: {
    // Bricolage ships 600/700/800 here; lighter requests snap to semibold.
    regular: fonts.displaySemibold,
    medium: fonts.displaySemibold,
    semibold: fonts.displaySemibold,
    bold: fonts.displayBold,
    extrabold: fonts.displayExtrabold,
  },
};

export function fontFor(family: FontFamilyName, weight: FontWeightName): string {
  return familyWeightMap[family][weight];
}

// ─── Type scale ──────────────────────────────────────────────────────────────

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodySmall'
  | 'label'
  | 'caption'
  | 'overline';

interface VariantSpec {
  family: FontFamilyName;
  weight: FontWeightName;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
  /** Cap on OS font scaling; tight UI uses lower values. */
  maxScale: number;
  uppercase?: boolean;
}

export const typeScale: Record<TextVariant, VariantSpec> = {
  display: { family: 'display', weight: 'extrabold', fontSize: 34, lineHeight: 40, letterSpacing: -0.4, maxScale: 1.2 },
  title: { family: 'display', weight: 'bold', fontSize: 26, lineHeight: 32, letterSpacing: -0.2, maxScale: 1.25 },
  heading: { family: 'display', weight: 'semibold', fontSize: 20, lineHeight: 26, letterSpacing: -0.1, maxScale: 1.3 },
  subheading: { family: 'body', weight: 'semibold', fontSize: 17, lineHeight: 24, maxScale: 1.4 },
  body: { family: 'body', weight: 'regular', fontSize: 16, lineHeight: 24, maxScale: 1.5 },
  bodySmall: { family: 'body', weight: 'regular', fontSize: 15, lineHeight: 22, maxScale: 1.5 },
  label: { family: 'body', weight: 'semibold', fontSize: 14, lineHeight: 20, maxScale: 1.3 },
  caption: { family: 'body', weight: 'regular', fontSize: 13, lineHeight: 18, maxScale: 1.4 },
  overline: {
    family: 'body',
    weight: 'bold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    maxScale: 1.3,
    uppercase: true,
  },
};

export function textStyleFor(variant: TextVariant, weight?: FontWeightName): TextStyle {
  const s = typeScale[variant];
  return {
    fontFamily: fontFor(s.family, weight ?? s.weight),
    fontSize: s.fontSize,
    lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing,
  };
}

// ─── Shadows ─────────────────────────────────────────────────────────────────
// Teal-tinted, as on the web (rgb(4 40 42)). iOS uses shadow*, Android elevation.

const shadowColor = scales.teal[950];

export const shadows: Record<'none' | 'card' | 'elevated' | 'modal', ViewStyle> = {
  none: {},
  card: {
    shadowColor,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  elevated: {
    shadowColor,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 6,
  },
  modal: {
    shadowColor,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 16,
  },
};

export const motion = {
  fast: 120,
  base: 200,
  slow: 320,
} as const;

import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { dark, light, scales, paper, ink } from './palette';
import { MIN_TOUCH, fonts, motion, radius, shadows, spacing, typeScale } from './tokens';

type ColorTokens = typeof light;
export type ColorToken = keyof ColorTokens;
type ColorScheme = 'light' | 'dark';

export const palette = { scales, paper, ink };

export interface Theme {
  scheme: ColorScheme;
  isDark: boolean;
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  shadows: typeof shadows;
  typeScale: typeof typeScale;
  fonts: typeof fonts;
  motion: typeof motion;
  minTouch: number;
}

function build(scheme: ColorScheme): Theme {
  return {
    scheme,
    isDark: scheme === 'dark',
    colors: scheme === 'dark' ? dark : light,
    spacing,
    radius,
    shadows,
    typeScale,
    fonts,
    motion,
    minTouch: MIN_TOUCH,
  };
}

const lightTheme: Theme = build('light');
export const darkTheme: Theme = build('dark');

function getTheme(scheme: ColorScheme): Theme {
  return scheme === 'dark' ? darkTheme : lightTheme;
}

/** Follows the system appearance. Returns a stable object per scheme. */
export function useTheme(): Theme {
  const scheme = useColorScheme();
  return useMemo(() => getTheme(scheme === 'dark' ? 'dark' : 'light'), [scheme]);
}

export {    typeScale, fonts,   } from './tokens';
export type { TextVariant, FontWeightName,  } from './tokens';
export { textStyleFor, GUTTER, MAX_CONTENT_WIDTH } from './tokens';

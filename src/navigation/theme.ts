import { DarkTheme, DefaultTheme, type Theme as NavTheme } from '@react-navigation/native';
import { fonts, type Theme } from '../theme';

/** React Navigation theme built from the semantic tokens. */
export function buildNavigationTheme(theme: Theme): NavTheme {
  const base = theme.isDark ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: {
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.header,
      text: theme.colors.text,
      border: theme.colors.border,
      notification: theme.colors.accent,
    },
    fonts: {
      regular: { fontFamily: fonts.body, fontWeight: 'normal' },
      medium: { fontFamily: fonts.bodyMedium, fontWeight: 'normal' },
      bold: { fontFamily: fonts.bodyBold, fontWeight: 'normal' },
      heavy: { fontFamily: fonts.bodyExtrabold, fontWeight: 'normal' },
    },
  };
}

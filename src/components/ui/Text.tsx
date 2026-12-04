import React from 'react';
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { fontFor, textStyleFor, typeScale, useTheme, type ColorToken, type FontWeightName, type TextVariant } from '../../theme';

export interface TextProps extends RNTextProps {
  /** display | title | heading | subheading | body | bodySmall | label | caption | overline. Default `body`. */
  variant?: TextVariant;
  /** Semantic colour token. Default `text`. */
  color?: ColorToken;
  /** Override the variant's weight (picks the right per-weight font file). */
  weight?: FontWeightName;
  align?: TextStyle['textAlign'];
  /** Cap for OS font scaling. Defaults come from the variant (display 1.2 ... body 1.5). */
  maxScale?: number;
}

/**
 * The only text primitive screens should use. Applies the type scale, the
 * per-weight font family, theme colour and capped Dynamic Type scaling.
 */
export function Text({ variant = 'body', color = 'text', weight, align, maxScale, style, children, ...rest }: TextProps) {
  const { colors } = useTheme();
  const spec = typeScale[variant];
  return (
    <RNText
      allowFontScaling
      maxFontSizeMultiplier={maxScale ?? spec.maxScale}
      style={[
        textStyleFor(variant, weight),
        { color: colors[color], textAlign: align },
        spec.uppercase ? { textTransform: 'uppercase' } : null,
        style,
      ]}
      {...rest}>
      {children}
    </RNText>
  );
}

export { fontFor };

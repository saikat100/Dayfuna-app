import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useTheme } from '../../theme';

const FULL = require('../../assets/logo.png');
const MARK = require('../../assets/logo-mark.png');
// White versions for dark backgrounds (the wordmark is navy).
const FULL_LIGHT = require('../../assets/logo-light.png');
const MARK_LIGHT = require('../../assets/logo-mark-light.png');

export interface LogoProps {
  /** `full` is the wordmark with tagline (926x269), `mark` is the "df" symbol (329x294). */
  variant?: 'full' | 'mark';
  /** Rendered height; width follows the aspect ratio. */
  height?: number;
  style?: StyleProp<ImageStyle>;
}

/** Brand logo. Swaps to the white artwork in dark mode. */
export function Logo({ variant = 'full', height = 48, style }: LogoProps) {
  const { isDark } = useTheme();
  const ratio = variant === 'full' ? 926 / 269 : 329 / 294;
  const source = variant === 'full' ? (isDark ? FULL_LIGHT : FULL) : isDark ? MARK_LIGHT : MARK;
  return (
    <Image
      source={source}
      accessibilityLabel="Dayfuna"
      accessibilityRole="image"
      resizeMode="contain"
      style={[{ height, width: height * ratio }, style]}
    />
  );
}

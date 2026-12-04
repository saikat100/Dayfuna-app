import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme, type ColorToken } from '../../theme';
import { Pressable, type PressableProps } from './Pressable';

export interface IconButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  icon: LucideIcon;
  /** Required: icon-only controls have no visible text for screen readers. */
  accessibilityLabel: string;
  /** `plain` has no background, `soft` a tinted circle, `solid` a teal circle. */
  variant?: 'plain' | 'soft' | 'solid';
  size?: number;
  iconColor?: ColorToken;
  /** Marks a toggle (favourite, filters) for screen readers. */
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon: Icon,
  variant = 'plain',
  size = 24,
  iconColor,
  selected,
  style,
  hitSlop = 4,
  ...rest
}: IconButtonProps) {
  const { colors, minTouch } = useTheme();
  const box = Math.max(minTouch, size + 16);
  const bg = variant === 'solid' ? colors.primary : variant === 'soft' ? colors.surfaceSunken : 'transparent';
  const color = iconColor ?? (variant === 'solid' ? 'textOnPrimary' : 'text');
  return (
    <Pressable
      borderless
      hitSlop={hitSlop}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={[{ width: box, height: box, borderRadius: box / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: bg }, style]}
      {...rest}>
      <Icon size={size} color={colors[color]} strokeWidth={2} />
    </Pressable>
  );
}

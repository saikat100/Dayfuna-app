import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Pressable, type PressableProps } from './Pressable';

export interface CardProps {
  children?: React.ReactNode;
  /** Inner padding in points. Default 16; use 0 for edge-to-edge photos. */
  padding?: number;
  /** `elevated` adds a soft teal-tinted shadow, `outlined` a border, `flat` a tinted fill. */
  variant?: 'elevated' | 'outlined' | 'flat';
  /** Makes the whole card a button. Provide `accessibilityLabel`. */
  onPress?: PressableProps['onPress'];
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: PressableProps['accessibilityRole'];
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function Card({
  children,
  padding = 16,
  variant = 'elevated',
  onPress,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole,
  style,
  testID,
}: CardProps) {
  const { colors, radius, shadows } = useTheme();
  const base: ViewStyle = {
    backgroundColor: variant === 'flat' ? colors.surfaceMuted : colors.surface,
    borderRadius: radius.xl,
    padding,
    overflow: variant === 'elevated' ? undefined : 'hidden',
    ...(variant === 'elevated' ? shadows.card : null),
    ...(variant === 'outlined' ? { borderWidth: 1, borderColor: colors.border } : null),
  };
  if (!onPress) {
    return (
      <View testID={testID} style={[base, style]}>
        {children}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityRole={accessibilityRole ?? 'button'}
      style={[base, style]}>
      {children}
    </Pressable>
  );
}

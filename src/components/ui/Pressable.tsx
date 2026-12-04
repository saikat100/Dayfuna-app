import React, { useCallback, useState } from 'react';
import { Platform, Pressable as RNPressable, StyleSheet, type PressableProps as RNPressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { haptic, type HapticKind } from '../../lib/haptics';
import { useTheme } from '../../theme';

export interface PressableProps extends Omit<RNPressableProps, 'style'> {
  style?: StyleProp<ViewStyle>;
  /** Style applied while pressed (in addition to platform feedback). */
  pressedStyle?: StyleProp<ViewStyle>;
  /** Fire a haptic on press. Use sparingly: primary actions, toggles. */
  haptic?: HapticKind;
  /** Android ripple colour override; defaults to a soft teal tint. */
  rippleColor?: string;
  /** Round ripple (icon buttons). */
  borderless?: boolean;
  /** Disable the iOS opacity change (when the child draws its own pressed state). */
  noFeedback?: boolean;
}

/**
 * Pressable with platform feedback: opacity on iOS, ripple on Android. Always
 * give it `accessibilityRole` and `accessibilityLabel` (defaults to role "button").
 */
export function Pressable({
  style,
  pressedStyle,
  haptic: hapticKind,
  rippleColor,
  borderless = false,
  noFeedback = false,
  onPress,
  onPressIn,
  onPressOut,
  disabled,
  accessibilityRole = 'button',
  accessibilityState,
  ...rest
}: PressableProps) {
  const { colors } = useTheme();
  const [pressed, setPressed] = useState(false);
  const handlePress = useCallback<NonNullable<RNPressableProps['onPress']>>(
    e => {
      if (hapticKind) haptic(hapticKind);
      onPress?.(e);
    },
    [hapticKind, onPress],
  );
  return (
    <RNPressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: !!disabled, ...accessibilityState }}
      disabled={disabled}
      onPress={handlePress}
      android_ripple={
        Platform.OS === 'android' && !noFeedback
          ? { color: rippleColor ?? `${colors.primary}33`, borderless, foreground: true }
          : undefined
      }
      onPressIn={e => {
        setPressed(true);
        onPressIn?.(e);
      }}
      onPressOut={e => {
        setPressed(false);
        onPressOut?.(e);
      }}
      style={StyleSheet.flatten([
        style,
        pressed && Platform.OS === 'ios' && !noFeedback ? { opacity: 0.7 } : null,
        pressed ? pressedStyle : null,
      ])}
      {...rest}
    />
  );
}

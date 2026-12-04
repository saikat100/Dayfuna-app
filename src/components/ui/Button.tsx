import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorToken } from '../../theme';
import { Pressable, type PressableProps } from './Pressable';
import { Text } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'children' | 'style'> {
  /** Visible label. Also the default accessibility label. */
  title: string;
  /**
   * primary = marigold action (the one main CTA per screen),
   * secondary = teal, ghost = text only / outlined, destructive = vermilion.
   */
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Icon shown before the label. */
  icon?: LucideIcon;
  /** Stretch to the container width. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const HEIGHT: Record<ButtonSize, number> = { sm: 40, md: 48, lg: 56 };

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  fullWidth = false,
  disabled,
  style,
  accessibilityLabel,
  accessibilityHint,
  haptic = variant === 'primary' || variant === 'destructive' ? 'light' : undefined,
  ...rest
}: ButtonProps) {
  const { colors, radius, minTouch } = useTheme();
  const isDisabled = disabled || loading;

  let bg: string = colors.action;
  let fg: ColorToken = 'textOnAction';
  let border: string = 'transparent';
  let pressedBg: string = colors.actionPressed;
  if (variant === 'secondary') {
    bg = colors.primary;
    fg = 'textOnPrimary';
    pressedBg = colors.primaryPressed;
  } else if (variant === 'ghost') {
    bg = 'transparent';
    fg = 'primary';
    border = colors.borderStrong;
    pressedBg = colors.primarySoft;
  } else if (variant === 'destructive') {
    bg = colors.danger;
    fg = 'textInverse';
    // textInverse is dark in dark mode; vermilion-300 needs dark text there.
    pressedBg = colors.dangerPressed;
  }

  const height = Math.max(HEIGHT[size], size === 'sm' ? minTouch : 0);
  const textVariant = size === 'sm' ? 'label' : 'subheading';

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      haptic={haptic}
      rippleColor={variant === 'ghost' ? undefined : '#ffffff33'}
      pressedStyle={{ backgroundColor: pressedBg }}
      style={[
        styles.base,
        {
          minHeight: height,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: variant === 'ghost' ? 1.5 : 0,
          borderRadius: radius.lg,
          paddingHorizontal: size === 'sm' ? 16 : 24,
          opacity: isDisabled && !loading ? 0.45 : 1,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
        },
        style,
      ]}
      {...rest}>
      <View style={styles.row}>
        {loading ? (
          <ActivityIndicator color={colors[fg]} />
        ) : (
          <>
            {Icon ? <Icon size={size === 'sm' ? 18 : 20} color={colors[fg]} strokeWidth={2.25} /> : null}
            <Text variant={textVariant} color={fg} weight="bold" numberOfLines={1} maxScale={1.3}>
              {title}
            </Text>
          </>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
});

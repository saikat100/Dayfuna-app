import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Check, type LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  /** Accessibility label when it should differ from `label`. */
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Filter / choice chip. Selected state is a filled teal pill with a check, not colour alone. */
export function Chip({ label, selected = false, onPress, icon: Icon, accessibilityLabel, disabled, style }: ChipProps) {
  const { colors, radius, minTouch } = useTheme();
  const Lead = selected ? Check : Icon;
  const fg = selected ? 'textOnPrimary' : 'text';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled: !!disabled }}
      hitSlop={{ top: Math.max(0, (minTouch - 40) / 2), bottom: Math.max(0, (minTouch - 40) / 2) }}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 6,
          minHeight: 40,
          paddingHorizontal: 14,
          borderRadius: radius.full,
          borderWidth: 1.5,
          borderColor: selected ? colors.primary : colors.borderStrong,
          backgroundColor: selected ? colors.primary : colors.surface,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}>
      {Lead ? <Lead size={16} color={colors[fg]} strokeWidth={2.5} /> : null}
      <Text variant="label" color={fg} maxScale={1.3}>
        {label}
      </Text>
    </Pressable>
  );
}

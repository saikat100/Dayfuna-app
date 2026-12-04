import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
  /** Optional count shown after the label. */
  count?: number;
}

export interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<SegmentOption<T>>;
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the whole control, for example "Booking status". */
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

/** 2-4 mutually exclusive options (Upcoming / Past, Guest / Host). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  style,
}: SegmentedControlProps<T>) {
  const { colors, radius, minTouch } = useTheme();
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={[
        { flexDirection: 'row', padding: 4, borderRadius: radius.lg, backgroundColor: colors.surfaceSunken },
        style,
      ]}>
      {options.map(opt => {
        const selected = opt.value === value;
        const label = opt.count !== undefined ? `${opt.label} (${opt.count})` : opt.label;
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            haptic="selection"
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              minHeight: Math.max(40, minTouch - 4),
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius.md,
              backgroundColor: selected ? colors.surface : 'transparent',
              paddingHorizontal: 8,
            }}>
            <Text variant="label" color={selected ? 'text' : 'textMuted'} weight={selected ? 'bold' : 'semibold'} numberOfLines={1} maxScale={1.2}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

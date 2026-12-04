import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface RatingStarsProps {
  /** 0-5, decimals allowed in display mode. */
  value: number;
  /** Review count shown as text, e.g. "(12)". */
  count?: number;
  size?: number;
  /** Compact form: one star, the number and the count ("4.8 (12)"). */
  compact?: boolean;
  /** Makes the stars tappable (integer 1-5) for writing a review. */
  onChange?: (value: number) => void;
  style?: StyleProp<ViewStyle>;
}

export function RatingStars({ value, count, size = 16, compact = false, onChange, style }: RatingStarsProps) {
  const { colors, minTouch } = useTheme();
  const rounded = Math.round(value * 10) / 10;
  const label = `Rated ${rounded.toFixed(1)} out of 5${count !== undefined ? `, ${count} ${count === 1 ? 'review' : 'reviews'}` : ''}`;

  if (onChange) {
    return (
      <View accessibilityRole="adjustable" accessibilityLabel={`Rating, ${value} of 5`} style={[{ flexDirection: 'row', gap: 2 }, style]}>
        {[1, 2, 3, 4, 5].map(n => (
          <Pressable
            key={n}
            haptic="selection"
            onPress={() => onChange(n)}
            accessibilityLabel={`${n} ${n === 1 ? 'star' : 'stars'}`}
            accessibilityState={{ selected: n <= value }}
            style={{ width: Math.max(size + 12, minTouch), height: Math.max(size + 12, minTouch), alignItems: 'center', justifyContent: 'center' }}>
            <Star size={size} color={n <= value ? colors.warning : colors.borderStrong} fill={n <= value ? colors.action : 'transparent'} strokeWidth={2} />
          </Pressable>
        ))}
      </View>
    );
  }

  if (compact) {
    return (
      <View accessible accessibilityLabel={label} style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
        <Star size={size} color={colors.warning} fill={colors.action} strokeWidth={1.5} />
        <Text variant="label" maxScale={1.3}>
          {rounded.toFixed(1)}
        </Text>
        {count !== undefined ? (
          <Text variant="caption" color="textMuted">
            ({count})
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View accessible accessibilityLabel={label} style={[{ flexDirection: 'row', alignItems: 'center', gap: 2 }, style]}>
      {[1, 2, 3, 4, 5].map(n => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <View key={n} style={{ width: size, height: size }}>
            <Star size={size} color={colors.borderStrong} strokeWidth={1.5} />
            {fill > 0 ? (
              <View style={{ position: 'absolute', left: 0, top: 0, width: size * fill, height: size, overflow: 'hidden' }}>
                <Star size={size} color={colors.warning} fill={colors.action} strokeWidth={1.5} />
              </View>
            ) : null}
          </View>
        );
      })}
      {count !== undefined ? (
        <Text variant="caption" color="textMuted" style={{ marginLeft: 4 }}>
          ({count})
        </Text>
      ) : null}
    </View>
  );
}

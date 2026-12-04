import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { formatCurrency, spokenCurrency } from '../../lib/format';
import type { ColorToken, TextVariant } from '../../theme';
import type { Decimal } from '../../types';
import { Text } from './Text';

export interface PriceTextProps {
  amount: Decimal | null | undefined;
  currency?: string;
  /** Unit after the amount, for example "per night". */
  unit?: string;
  /** Struck-through original price. */
  was?: Decimal | null;
  variant?: TextVariant;
  color?: ColorToken;
  style?: StyleProp<ViewStyle>;
}

/** BDT prices as `৳12,500 per night`, with a spoken label ("12,500 Bangladeshi taka per night"). */
export function PriceText({ amount, currency = 'BDT', unit, was, variant = 'subheading', color = 'text', style }: PriceTextProps) {
  const spoken = `${spokenCurrency(amount, currency)}${unit ? ` ${unit}` : ''}`;
  return (
    <View accessible accessibilityLabel={spoken} style={[{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }, style]}>
      {was != null ? (
        <Text variant="bodySmall" color="textSubtle" style={{ textDecorationLine: 'line-through' }}>
          {formatCurrency(was, currency)}
        </Text>
      ) : null}
      <Text variant={variant} color={color} weight="bold">
        {formatCurrency(amount, currency)}
      </Text>
      {unit ? (
        <Text variant="bodySmall" color="textMuted">
          {unit}
        </Text>
      ) : null}
    </View>
  );
}

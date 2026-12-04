import React from 'react';
import { View } from 'react-native';
import { formatCurrency, plural, spokenCurrency } from '../../lib/format';
import { priceBreakdown, quoteStay } from '../../lib/stay';
import { packageTotal } from '../../lib/explore';
import { useTheme } from '../../theme';
import type { Service } from '../../types';
import { Text } from '../ui';

interface Row {
  key: string;
  label: string;
  amount: string;
  spoken: string;
  strong?: boolean;
}

/** Rows for a stay (nights x rate + cleaning) or a per-person package. Null when there is nothing to price yet. */
export function priceRows(service: Service, kind: 'stay' | 'package' | 'legacy', nights: number, guests: number): Row[] | null {
  const cur = service.currency;
  if (kind === 'stay') {
    if (nights < 1) return null;
    return priceBreakdown(quoteStay(service, nights), cur).map(l => ({
      key: l.key,
      label: l.label,
      amount: l.amount,
      strong: l.strong,
      spoken: `${l.label}, ${spokenCurrency(Number(l.amount.replace(/[^\d.]/g, '')), cur)}`,
    }));
  }
  if (kind === 'package') {
    const total = packageTotal(service, guests);
    if (total == null) return null;
    const unit = Number(service.price);
    return [
      { key: 'people', label: `${formatCurrency(unit, cur)} x ${plural(guests, 'person', 'people')}`, amount: formatCurrency(total, cur), spoken: `${plural(guests, 'person', 'people')}, ${spokenCurrency(total, cur)}` },
      { key: 'total', label: 'Total', amount: formatCurrency(total, cur), strong: true, spoken: `Total, ${spokenCurrency(total, cur)}` },
    ];
  }
  return null;
}

export function PriceBreakdown({ rows }: { rows: Row[] }) {
  const { colors } = useTheme();
  return (
    <View accessibilityLabel="Price breakdown" style={{ gap: 8 }}>
      {rows.map(r => (
        <View
          key={r.key}
          accessible
          accessibilityLabel={r.spoken}
          style={[
            { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
            r.strong ? { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 4 } : null,
          ]}>
          <Text variant={r.strong ? 'subheading' : 'bodySmall'} weight={r.strong ? 'bold' : 'regular'} color={r.strong ? 'text' : 'textMuted'} style={{ flex: 1 }}>
            {r.label}
          </Text>
          <Text variant={r.strong ? 'heading' : 'bodySmall'} weight={r.strong ? 'extrabold' : 'semibold'}>
            {r.amount}
          </Text>
        </View>
      ))}
    </View>
  );
}

import React from 'react';
import { View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { formatCurrency } from '../../lib/format';
import type { MonthBar } from '../../lib/host';
import { fonts, useTheme } from '../../theme';
import { Text } from '../ui';

const H = 120;
const W = 300;

/** Six small bars of booked revenue per month, drawn with react-native-svg (no chart library). */
export function EarningsChart({ bars }: { bars: MonthBar[] }) {
  const { colors } = useTheme();
  const max = Math.max(1, ...bars.map(b => b.amount));
  const gap = 12;
  const bw = (W - gap * (bars.length - 1)) / bars.length;
  const summary = bars.map(b => `${b.label} ${formatCurrency(b.amount)}`).join(', ');
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Booked revenue by month: ${summary}`}>
      <Svg width="100%" height={H + 22} viewBox={`0 0 ${W} ${H + 22}`} preserveAspectRatio="xMidYMid meet">
        {bars.map((b, i) => {
          const h = b.amount > 0 ? Math.max(4, (b.amount / max) * (H - 8)) : 2;
          const last = i === bars.length - 1;
          return (
            <React.Fragment key={b.key}>
              <Rect
                x={i * (bw + gap)}
                y={H - h}
                width={bw}
                height={h}
                rx={6}
                fill={last ? colors.action : colors.primary}
                opacity={last ? 1 : 0.85}
              />
              <SvgText x={i * (bw + gap) + bw / 2} y={H + 16} fontSize={12} fontFamily={fonts.bodyMedium} fill={colors.textMuted} textAnchor="middle">
                {b.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
      <Text variant="caption" color="textMuted">
        Booked revenue by check-in month
      </Text>
    </View>
  );
}

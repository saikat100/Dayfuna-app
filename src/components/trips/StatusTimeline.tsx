import React from 'react';
import { View } from 'react-native';
import { Check, Circle, X } from 'lucide-react-native';
import { formatDateTime } from '../../lib/dates';
import { useTheme } from '../../theme';
import { Text } from '../ui';
import { timelineSteps, type StepState } from './timeline';
import type { Booking } from '../../types';

/** Vertical booking progress. State is shown by icon and text, not colour alone. */
export function StatusTimeline({ booking }: { booking: Booking }) {
  const { colors } = useTheme();
  const steps = timelineSteps(booking);
  const spoken = steps.map(s => `${s.label}${s.state === 'current' ? ', current step' : s.state === 'upcoming' ? ', not yet' : ''}`).join('. ');
  const dot = (state: StepState) => {
    const base = { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' } as const;
    if (state === 'done') return <View style={[base, { backgroundColor: colors.success }]}><Check size={14} color={colors.textInverse} strokeWidth={3} /></View>;
    if (state === 'failed') return <View style={[base, { backgroundColor: colors.danger }]}><X size={14} color={colors.textInverse} strokeWidth={3} /></View>;
    if (state === 'current') return <View style={[base, { backgroundColor: colors.primary }]}><Circle size={8} color={colors.textOnPrimary} fill={colors.textOnPrimary} /></View>;
    return <View style={[base, { borderWidth: 2, borderColor: colors.borderStrong }]} />;
  };
  return (
    <View accessible accessibilityLabel={`Booking progress. ${spoken}`}>
      {steps.map((s, i) => (
        <View key={s.key} style={{ flexDirection: 'row', gap: 12 }} importantForAccessibility="no-hide-descendants">
          <View style={{ alignItems: 'center' }}>
            {dot(s.state)}
            {i < steps.length - 1 ? <View style={{ width: 2, flex: 1, minHeight: 16, backgroundColor: s.state === 'done' ? colors.success : colors.border }} /> : null}
          </View>
          <View style={{ flex: 1, paddingBottom: i < steps.length - 1 ? 14 : 0 }}>
            <Text variant="label" weight={s.state === 'current' || s.state === 'failed' ? 'bold' : 'semibold'} color={s.state === 'upcoming' ? 'textSubtle' : 'text'}>
              {s.label}
            </Text>
            {s.at ? (
              <Text variant="caption" color="textMuted">
                {formatDateTime(s.at)}
              </Text>
            ) : null}
            {s.note ? (
              <Text variant="caption" color="textMuted">
                Reason: {s.note}
              </Text>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

import React from 'react';
import { View } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';
import { plural } from '../../lib/format';
import { useTheme } from '../../theme';
import { IconButton, Text } from '../ui';

export interface GuestStepperProps {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max: number;
  /** Row title. Default "Guests". */
  label?: string;
  hint?: string;
  unit?: { one: string; many: string };
}

/** Guests / people counter capped by the listing's capacity. Large targets, spoken value. */
export function GuestStepper({ value, onChange, min = 1, max, label = 'Guests', hint, unit = { one: 'guest', many: 'guests' } }: GuestStepperProps) {
  const { colors, radius } = useTheme();
  const atMin = value <= min;
  const atMax = value >= max;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: 12,
        paddingLeft: 16,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
      }}>
      <View style={{ flex: 1 }}>
        <Text variant="subheading" weight="bold">
          {label}
        </Text>
        <Text variant="caption" color="textMuted">
          {hint ?? `Up to ${plural(max, unit.one, unit.many)}`}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} accessibilityRole="adjustable" accessibilityLabel={`${label}, ${plural(value, unit.one, unit.many)}`}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => {
          if (e.nativeEvent.actionName === 'increment' && !atMax) onChange(value + 1);
          if (e.nativeEvent.actionName === 'decrement' && !atMin) onChange(value - 1);
        }}
        accessibilityValue={{ min, max, now: value, text: plural(value, unit.one, unit.many) }}>
        <IconButton
          icon={Minus}
          variant="soft"
          size={20}
          haptic="selection"
          disabled={atMin}
          style={{ opacity: atMin ? 0.35 : 1 }}
          accessibilityLabel={`One fewer ${unit.one}`}
          onPress={() => onChange(Math.max(min, value - 1))}
        />
        <Text variant="title" align="center" style={{ minWidth: 36 }} maxScale={1.2}>
          {value}
        </Text>
        <IconButton
          icon={Plus}
          variant="soft"
          size={20}
          haptic="selection"
          disabled={atMax}
          style={{ opacity: atMax ? 0.35 : 1 }}
          accessibilityLabel={`One more ${unit.one}`}
          onPress={() => onChange(Math.min(max, value + 1))}
        />
      </View>
    </View>
  );
}

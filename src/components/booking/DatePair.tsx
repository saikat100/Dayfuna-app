import React from 'react';
import { View } from 'react-native';
import { CalendarDays } from 'lucide-react-native';
import { formatDay, nightsBetween, spokenDay } from '../../lib/dates';
import { plural } from '../../lib/format';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useTheme } from '../../theme';
import type { ISODate } from '../../types';
import { Pressable, Text } from '../ui';

/** Check-in / check-out tiles with the night count between them. */
export function DatePair({ checkIn, checkOut, onPress }: { checkIn?: ISODate | null; checkOut?: ISODate | null; onPress?: () => void }) {
  const { colors, radius } = useTheme();
  // Narrow phones (iPhone SE, 360dp Android) have no room for the weekday.
  const weekday = useResponsive().width >= 400;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const Wrapper = onPress ? Pressable : View;
  const label = checkIn && checkOut
    ? `Check-in ${spokenDay(checkIn)}, check-out ${spokenDay(checkOut)}, ${plural(nights, 'night')}`
    : checkIn
      ? `Check-in ${spokenDay(checkIn)}. Choose a check-out date`
      : 'Choose check-in and check-out dates';
  return (
    <Wrapper
      {...(onPress ? { onPress, accessibilityRole: 'button' as const, accessibilityHint: 'Change dates' } : {})}
      accessible
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        overflow: 'hidden',
      }}>
      <Tile caption="Check-in" value={checkIn ? formatDay(checkIn, weekday) : 'Add date'} muted={!checkIn} />
      <View style={{ width: 1, alignSelf: 'stretch', backgroundColor: colors.border }} />
      <Tile caption="Check-out" value={checkOut ? formatDay(checkOut, weekday) : 'Add date'} muted={!checkOut} />
      <View style={{ paddingHorizontal: 12, alignItems: 'center', gap: 2 }}>
        <CalendarDays size={18} color={colors.primary} />
        {nights > 0 ? (
          <Text variant="caption" color="primary" weight="bold" maxScale={1.2}>
            {nights}n
          </Text>
        ) : null}
      </View>
    </Wrapper>
  );
}

function Tile({ caption, value, muted }: { caption: string; value: string; muted?: boolean }) {
  return (
    <View style={{ flex: 1, paddingVertical: 12, paddingHorizontal: 14, gap: 2 }}>
      <Text variant="overline" color="textMuted" maxScale={1.2}>
        {caption}
      </Text>
      <Text variant="label" weight="bold" color={muted ? 'textSubtle' : 'text'} numberOfLines={2}>
        {value}
      </Text>
    </View>
  );
}

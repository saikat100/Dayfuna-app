import React from 'react';
import { View } from 'react-native';
import { Moon, Users } from 'lucide-react-native';
import { formatDateRange, parseISODate, todayISO } from '../../lib/dates';
import { formatCurrency, plural } from '../../lib/format';
import { timingHint } from '../../lib/host';
import { useTheme } from '../../theme';
import type { Booking } from '../../types';
import { Avatar, Card, StatusPill, Text } from '../ui';

const d = (v?: string | null) => (v ? String(v).slice(0, 10) : null);

export interface HostBookingRowProps {
  booking: Booking;
  onPress: () => void;
}

/** A booking in host lists: guest, listing, dates, price, status and a timing hint. */
export function HostBookingRow({ booking, onPress }: HostBookingRowProps) {
  const { colors } = useTheme();
  const range = formatDateRange(d(booking.checkIn), d(booking.checkOut));
  const hint = timingHint(booking, todayISO());
  const nights = booking.nights ?? (booking.checkIn && booking.checkOut ? Math.round((parseISODate(booking.checkOut).getTime() - parseISODate(booking.checkIn).getTime()) / 86400000) : null);
  const guest = booking.user?.name ?? 'Guest';
  return (
    <Card
      onPress={onPress}
      padding={14}
      accessibilityLabel={`${guest}, ${booking.service?.title ?? 'booking'}, ${range}, ${booking.status.toLowerCase().replace('_', ' ')}`}
      accessibilityHint="Opens booking details">
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Avatar name={guest} uri={booking.user?.avatar} size={44} />
        <View style={{ flex: 1 }}>
          <Text variant="subheading" numberOfLines={1}>
            {guest}
          </Text>
          <Text variant="caption" color="textMuted" numberOfLines={1}>
            {booking.service?.title}
          </Text>
        </View>
        <StatusPill status={booking.status} size="sm" />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, gap: 8 }}>
        <View style={{ flex: 1, gap: 2 }}>
          {range ? (
            <Text variant="label" weight="semibold">
              {range}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {nights ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Moon size={13} color={colors.textMuted} />
                <Text variant="caption" color="textMuted">
                  {plural(nights, 'night')}
                </Text>
              </View>
            ) : null}
            {booking.guests ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Users size={13} color={colors.textMuted} />
                <Text variant="caption" color="textMuted">
                  {plural(booking.guests, 'guest')}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <Text variant="subheading" weight="bold">
          {formatCurrency(booking.totalAmount, booking.currency)}
        </Text>
      </View>
      {hint ? (
        <Text variant="caption" color="primary" weight="bold" style={{ marginTop: 8 }}>
          {hint}
        </Text>
      ) : null}
    </Card>
  );
}

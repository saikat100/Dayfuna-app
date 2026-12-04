import React from 'react';
import { View } from 'react-native';
import { CalendarDays, Users } from 'lucide-react-native';
import { formatCurrency, num, plural, spokenCurrency } from '../../lib/format';
import { formatDateRange } from '../../lib/dates';
import { bookingStatusLabel } from '../../lib/status';
import { locationLine } from '../../lib/stay';
import { useTheme } from '../../theme';
import type { Booking } from '../../types';
import { ServiceImage } from '../service/ServiceImage';
import { Card, StatusPill, Text } from '../ui';

export function tripSpokenSummary(b: Booking): string {
  const parts = [b.service?.title ?? 'Booking', bookingStatusLabel(b.status)];
  const range = formatDateRange(b.checkIn, b.checkOut);
  if (range) parts.push(range);
  parts.push(spokenCurrency(num(b.totalAmount), b.currency));
  return parts.join(', ');
}

/** One booking in the Trips list. */
export function TripCard({ booking, onPress }: { booking: Booking; onPress: () => void }) {
  const { colors } = useTheme();
  const place = booking.service ? locationLine({ area: booking.service.area, city: booking.service.city, country: undefined }) : '';
  const range = formatDateRange(booking.checkIn, booking.checkOut);
  return (
    <Card padding={0} onPress={onPress} accessibilityLabel={tripSpokenSummary(booking)} accessibilityHint="Opens booking details">
      <View style={{ flexDirection: 'row' }}>
        <ServiceImage uri={booking.service?.thumbnail} style={{ width: 104, minHeight: 132 }} />
        <View style={{ flex: 1, padding: 12, gap: 6 }}>
          <StatusPill status={booking.status} size="sm" />
          <Text variant="subheading" numberOfLines={2}>
            {booking.service?.title ?? 'Booking'}
          </Text>
          {place ? (
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {place}
            </Text>
          ) : null}
          {range ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <CalendarDays size={14} color={colors.textSubtle} />
              <Text variant="caption" color="textMuted" style={{ flexShrink: 1 }}>
                {range}
              </Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            {booking.guests ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Users size={14} color={colors.textSubtle} />
                <Text variant="caption" color="textMuted">
                  {plural(booking.guests, 'guest')}
                </Text>
              </View>
            ) : (
              <View />
            )}
            <Text variant="label" weight="extrabold">
              {formatCurrency(booking.totalAmount, booking.currency)}
            </Text>
          </View>
        </View>
      </View>
    </Card>
  );
}

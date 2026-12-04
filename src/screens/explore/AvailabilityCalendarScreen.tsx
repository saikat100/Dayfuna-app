import React, { useState } from 'react';
import { View } from 'react-native';
import { DatePair } from '../../components/booking/DatePair';
import { RangeCalendar } from '../../components/calendar/RangeCalendar';
import { Button, ErrorState, Screen, Skeleton, StickyFooterBar, Text } from '../../components/ui';
import { useAvailability } from '../../hooks/useService';
import { nightsBetween } from '../../lib/dates';
import { plural } from '../../lib/format';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { ISODate } from '../../types';

/** Month-by-month view of free and taken nights, with the option to carry a range into booking. */
export function AvailabilityCalendarScreen({ navigation, route }: RootStackScreenProps<'AvailabilityCalendar'>) {
  const { colors, radius } = useTheme();
  const { serviceId, slug } = route.params;
  const { data, loading, error, refetch } = useAvailability(serviceId);
  const [checkIn, setCheckIn] = useState<ISODate | null>(route.params.checkIn ?? null);
  const [checkOut, setCheckOut] = useState<ISODate | null>(route.params.checkOut ?? null);

  const minNights = data?.minNights ?? route.params.minNights ?? 1;
  const maxNights = data ? data.maxNights : route.params.maxNights ?? null;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  return (
    <Screen
      scroll
      topPadding={8}
      footer={
        <StickyFooterBar>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <Text variant="bodySmall" color="textMuted" style={{ flex: 1 }}>
              {nights > 0 ? plural(nights, 'night') + ' selected' : 'Pick check-in and check-out'}
            </Text>
            <Button
              title="Continue"
              size="lg"
              disabled={!checkIn || !checkOut}
              onPress={() => navigation.replace('DateGuests', { serviceId, slug, checkIn: checkIn ?? undefined, checkOut: checkOut ?? undefined })}
            />
          </View>
        </StickyFooterBar>
      }>
      <View style={{ gap: 16 }}>
        <DatePair checkIn={checkIn} checkOut={checkOut} />
        {loading ? (
          <View accessible accessibilityLabel="Loading availability">
            <Skeleton height={340} radius={radius.xl} />
          </View>
        ) : error ? (
          <ErrorState error={error} title="Availability did not load" onRetry={refetch} />
        ) : (
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
            <RangeCalendar
              checkIn={checkIn}
              checkOut={checkOut}
              unavailable={data?.unavailable}
              minNights={minNights}
              maxNights={maxNights}
              onChange={n => {
                setCheckIn(n.checkIn);
                setCheckOut(n.checkOut);
              }}
            />
          </View>
        )}
        <Text variant="caption" color="textMuted">
          {minNights > 1 ? `Minimum stay ${plural(minNights, 'night')}. ` : ''}
          {maxNights ? `Maximum stay ${plural(maxNights, 'night')}. ` : ''}
          Check-out is the day you leave, so it can be a day the next guest arrives.
        </Text>
      </View>
    </Screen>
  );
}

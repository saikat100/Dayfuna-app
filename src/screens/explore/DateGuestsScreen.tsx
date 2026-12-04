import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { Info } from 'lucide-react-native';
import { DatePair } from '../../components/booking/DatePair';
import { GuestStepper } from '../../components/booking/GuestStepper';
import { PriceBreakdown, priceRows } from '../../components/booking/PriceBreakdown';
import { ServiceMini } from '../../components/booking/ServiceMini';
import { RangeCalendar } from '../../components/calendar/RangeCalendar';
import { Button, ErrorState, Screen, Skeleton, StickyFooterBar, Text } from '../../components/ui';
import { useAvailability, useService } from '../../hooks/useService';
import { nightsBetween, todayISO, formatDay } from '../../lib/dates';
import { bookingKind, rangeHasTakenNight } from '../../lib/explore';
import { formatCurrency, plural } from '../../lib/format';
import { validateStayRequest } from '../../lib/stay';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { ISODate } from '../../types';

/** Step 1 of booking: choose dates (stays) or start date (packages) and the number of guests. */
export function DateGuestsScreen({ navigation, route }: RootStackScreenProps<'DateGuests'>) {
  const { colors, radius } = useTheme();
  const { slug, serviceId, startDate: routeStart } = route.params;
  const { data: service, loading, error, refetch } = useService(slug);
  const kind = service ? bookingKind(service) : 'stay';
  const availability = useAvailability(serviceId, kind === 'stay');

  const [checkIn, setCheckIn] = useState<ISODate | null>(route.params.checkIn ?? null);
  const [checkOut, setCheckOut] = useState<ISODate | null>(route.params.checkOut ?? null);
  const [startDate, setStartDate] = useState<ISODate | null>(routeStart ?? null);
  const [guests, setGuests] = useState(Math.max(1, route.params.guests ?? 1));

  const maxGuests = service?.maxGuests ?? (kind === 'package' ? 50 : 1);
  const minNights = availability.data?.minNights ?? service?.minNights ?? 1;
  const maxNights = availability.data?.maxNights ?? service?.maxNights ?? null;
  const ranges = useMemo(() => availability.data?.unavailable ?? [], [availability.data]);

  // Keep guests within capacity once the listing arrives.
  useEffect(() => {
    if (service && guests > maxGuests) setGuests(maxGuests);
  }, [service, guests, maxGuests]);

  // Dates that were valid when picked can be taken by the time availability loads.
  useEffect(() => {
    if (checkIn && checkOut && rangeHasTakenNight(checkIn, checkOut, ranges)) {
      setCheckOut(null);
    }
  }, [ranges, checkIn, checkOut]);

  if (loading && !service) {
    return (
      <Screen scroll topPadding={8}>
        <View style={{ gap: 16 }} accessibilityLabel="Loading" accessible>
          <Skeleton height={100} radius={radius.xl} />
          <Skeleton height={64} radius={radius.xl} />
          <Skeleton height={340} radius={radius.xl} />
        </View>
      </Screen>
    );
  }
  if (error || !service) {
    return (
      <Screen>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const problem =
    kind === 'stay' && checkIn && checkOut
      ? validateStayRequest({ service: { maxGuests, minNights, maxNights }, checkIn, checkOut, guests, today: todayISO() })
      : null;
  const rows = priceRows(service, kind, nights, guests);
  const ready = kind === 'stay' ? !!checkIn && !!checkOut && !problem : true;
  const total = rows?.find(r => r.strong)?.amount;

  const next = () =>
    navigation.navigate('BookingReview', {
      serviceId,
      slug,
      guests,
      ...(kind === 'stay' && checkIn && checkOut ? { checkIn, checkOut } : {}),
      ...(kind === 'package' && startDate ? { startDate } : {}),
    });

  return (
    <Screen
      scroll
      topPadding={8}
      contentContainerStyle={{ paddingBottom: 24 }}
      footer={
        <StickyFooterBar>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ flex: 1 }} accessible accessibilityLabel={total ? `Total ${total}` : 'Total not calculated yet'}>
              {total ? (
                <>
                  <Text variant="heading" weight="extrabold">
                    {total}
                  </Text>
                  <Text variant="caption" color="textMuted" numberOfLines={1}>
                    {kind === 'stay' ? `for ${plural(nights, 'night')}` : `for ${plural(guests, 'person', 'people')}`}
                  </Text>
                </>
              ) : (
                <Text variant="bodySmall" color="textMuted">
                  {kind === 'stay' ? 'Pick your dates to see the total' : `${formatCurrency(service.price, service.currency)} per ${service.priceType === 'PER_PERSON' ? 'person' : 'booking'}`}
                </Text>
              )}
            </View>
            <Button title="Continue" size="lg" disabled={!ready} onPress={next} haptic="light" accessibilityHint="Goes to review your request" />
          </View>
        </StickyFooterBar>
      }>
      <View style={{ gap: 20 }}>
        <ServiceMini service={service} />

        {kind === 'stay' ? (
          <View style={{ gap: 12 }}>
            <Text variant="heading" accessibilityRole="header">
              Choose your dates
            </Text>
            <DatePair checkIn={checkIn} checkOut={checkOut} />
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
              <RangeCalendar
                checkIn={checkIn}
                checkOut={checkOut}
                unavailable={ranges}
                minNights={minNights}
                maxNights={maxNights}
                onChange={n => {
                  setCheckIn(n.checkIn);
                  setCheckOut(n.checkOut);
                }}
              />
            </View>
            <Hint>
              {minNights > 1 || maxNights
                ? `Stay ${minNights > 1 ? `at least ${plural(minNights, 'night')}` : ''}${minNights > 1 && maxNights ? ', ' : ''}${maxNights ? `at most ${plural(maxNights, 'night')}` : ''}.`
                : 'Check-out is the day you leave. Nights already taken are crossed out.'}
            </Hint>
            {availability.error ? <Hint tone="warning">We could not load availability. The host will confirm your dates.</Hint> : null}
            {problem ? (
              <Text variant="bodySmall" color="danger" accessibilityRole="alert">
                {problem}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={{ gap: 12 }}>
          {kind !== 'stay' ? (
            <Text variant="heading" accessibilityRole="header">
              Who is coming
            </Text>
          ) : null}
          <GuestStepper
            value={guests}
            onChange={setGuests}
            max={maxGuests}
            label={kind === 'package' ? 'People' : 'Guests'}
            unit={kind === 'package' ? { one: 'person', many: 'people' } : undefined}
            hint={kind === 'stay' ? undefined : service.maxGuests ? undefined : 'How many people are travelling'}
          />
        </View>

        {kind === 'package' ? (
          <View style={{ gap: 12 }}>
            <Text variant="heading" accessibilityRole="header">
              Preferred start day <Text variant="body" color="textMuted">(optional)</Text>
            </Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 12 }}>
              <RangeCalendar
                mode="single"
                checkIn={startDate}
                checkOut={null}
                onChange={n => setStartDate(n.checkIn)}
                legend={false}
              />
            </View>
            <Hint>{startDate ? `You asked to start on ${formatDay(startDate, true)}. The host confirms the date with you.` : 'The host confirms the date with you.'}</Hint>
            {startDate ? <Button title="Clear start day" variant="ghost" size="sm" onPress={() => setStartDate(null)} /> : null}
          </View>
        ) : null}

        {rows ? (
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 }}>
            <Text variant="subheading" weight="bold" accessibilityRole="header">
              Price
            </Text>
            <PriceBreakdown rows={rows} />
          </View>
        ) : null}
      </View>
    </Screen>
  );
}

function Hint({ children, tone = 'muted' }: { children: React.ReactNode; tone?: 'muted' | 'warning' }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
      <Info size={16} color={tone === 'warning' ? colors.warning : colors.textMuted} style={{ marginTop: 2 }} />
      <Text variant="caption" color={tone === 'warning' ? 'textOnWarningSoft' : 'textMuted'} style={{ flex: 1 }}>
        {children}
      </Text>
    </View>
  );
}

import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { BellRing, CalendarCheck, Check, MessageCircle } from 'lucide-react-native';
import { bookingApi } from '../../api';
import { Button, PaintedFrame, Screen, Skeleton, StatusPill, Text } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { formatDateRange } from '../../lib/dates';
import { formatCurrency, plural } from '../../lib/format';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const STEPS = [
  { Icon: CalendarCheck, title: 'The host reviews your request', text: 'They confirm the dates or get back to you.' },
  { Icon: BellRing, title: 'You hear back here', text: 'We notify you as soon as the status changes.' },
  { Icon: MessageCircle, title: 'Chat with the host', text: 'Ask questions and settle details in Messages.' },
];

/** Final step: the request is in. Summary, what happens next, and a way to the trip. */
export function BookingSuccessScreen({ navigation, route }: RootStackScreenProps<'BookingSuccess'>) {
  const { colors, radius } = useTheme();
  const { bookingId, bookingNumber } = route.params;
  const { data: booking, loading } = useApi(() => bookingApi.getBookingById(bookingId), [bookingId]);

  const openTrip = () =>
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [{ name: 'Tabs', params: { screen: 'Trips' } }, { name: 'BookingDetail', params: { bookingId } }],
      }),
    );
  const keepExploring = () =>
    navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Tabs', params: { screen: 'Explore' } }] }));

  // The request is already sent: Android back leaves the flow instead of returning to the form.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      keepExploring();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const service = booking?.service;
  const stay = booking?.checkIn && booking?.checkOut;

  return (
    <Screen
      scroll
      topPadding={24}
      footer={undefined}
      contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 24 }}>
        <PaintedFrame paint="marigold" tilt={-0.6}>
          <View style={{ alignItems: 'center', gap: 12 }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.successSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Check size={34} color={colors.success} strokeWidth={3} />
            </View>
            <Text variant="title" align="center" accessibilityRole="header">
              Request sent
            </Text>
            <Text variant="body" color="textMuted" align="center">
              Nothing is charged. {service?.title ? `The host of ${service.title} will review it.` : 'The host will review it.'}
            </Text>
            {bookingNumber || booking?.bookingNumber ? (
              <Text variant="label" color="primary" weight="bold" accessibilityLabel={`Booking number ${bookingNumber ?? booking?.bookingNumber}`}>
                {bookingNumber ?? booking?.bookingNumber}
              </Text>
            ) : null}
          </View>
        </PaintedFrame>

        <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 10 }}>
          {loading ? (
            <>
              <Skeleton height={18} width="70%" />
              <Skeleton height={14} width="50%" />
              <Skeleton height={14} width="40%" />
            </>
          ) : booking ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <Text variant="subheading" weight="bold" numberOfLines={2} style={{ flex: 1 }}>
                  {service?.title ?? 'Your request'}
                </Text>
                <StatusPill status={booking.status} />
              </View>
              {stay ? <Text variant="bodySmall">{formatDateRange(booking.checkIn, booking.checkOut)}{booking.nights ? ` · ${plural(booking.nights, 'night')}` : ''}</Text> : null}
              {booking.guests ? <Text variant="bodySmall" color="textMuted">{plural(booking.guests, 'guest')}</Text> : null}
              <Text variant="subheading" weight="extrabold">
                {formatCurrency(booking.totalAmount, booking.currency)}
              </Text>
            </>
          ) : (
            <Text variant="bodySmall" color="textMuted">
              Your request was sent. Open it from Trips to see the details.
            </Text>
          )}
        </View>

        <View style={{ gap: 14 }}>
          <Text variant="heading" accessibilityRole="header">
            What happens next
          </Text>
          {STEPS.map(({ Icon, title, text }) => (
            <View key={title} accessible accessibilityLabel={`${title}. ${text}`} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="label" weight="bold">
                  {title}
                </Text>
                <Text variant="bodySmall" color="textMuted">
                  {text}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ gap: 12 }}>
          <Button title="View my trip" size="lg" fullWidth onPress={openTrip} haptic="light" />
          <Button title="Keep exploring" variant="ghost" fullWidth onPress={keepExploring} />
        </View>
      </View>
    </Screen>
  );
}

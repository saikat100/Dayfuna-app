import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { AlertCircle, Clock, ShieldCheck, ScrollText } from 'lucide-react-native';
import { bookingApi } from '../../api';
import { DatePair } from '../../components/booking/DatePair';
import { PriceBreakdown, priceRows } from '../../components/booking/PriceBreakdown';
import { ServiceMini } from '../../components/booking/ServiceMini';
import { Button, ErrorState, Pressable, Screen, Skeleton, StickyFooterBar, Text, TextArea, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useService } from '../../hooks/useService';
import { ApiError } from '../../api/errors';
import { bookingErrorMessage, bookingKind } from '../../lib/explore';
import { formatCurrency, plural } from '../../lib/format';
import { formatDay, formatClock, nightsBetween, todayISO } from '../../lib/dates';
import { CANCELLATION_LABEL, CANCELLATION_NOTE, CANCELLATION_TEXT, validateStayRequest } from '../../lib/stay';
import { useRequireAuth } from '../../navigation/useRequireAuth';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

/** Step 2 of booking: review the request, add a note for the host, send it. */
export function BookingReviewScreen({ navigation, route }: RootStackScreenProps<'BookingReview'>) {
  const { colors, radius } = useTheme();
  const toast = useToast();
  const { slug, serviceId, checkIn, checkOut, guests, startDate } = route.params;
  const { data: service, loading, error, refetch } = useService(slug);
  const { isAuthenticated, user } = useAuth();
  const requireAuth = useRequireAuth();
  const [notes, setNotes] = useState(route.params.notes ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<{ message: string; conflict: boolean } | null>(null);
  const wasSignedOut = useRef(!isAuthenticated);

  // Back from the sign-in modal: the request is exactly as left; say so.
  useEffect(() => {
    if (wasSignedOut.current && isAuthenticated) {
      wasSignedOut.current = false;
      toast.success('Signed in. Tap Request to book to send your request.');
    }
  }, [isAuthenticated, toast]);

  if (loading && !service) {
    return (
      <Screen scroll topPadding={8}>
        <View style={{ gap: 16 }} accessible accessibilityLabel="Loading">
          <Skeleton height={100} radius={radius.xl} />
          <Skeleton height={72} radius={radius.xl} />
          <Skeleton height={160} radius={radius.xl} />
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

  const kind = bookingKind(service);
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const rows = priceRows(service, kind, nights, guests);
  const total = rows?.find(r => r.strong)?.amount;
  const rules = (service.houseRules ?? '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);
  const notGuest = isAuthenticated && !!user && user.role !== 'USER';
  const problem =
    kind === 'stay'
      ? validateStayRequest({ service, checkIn, checkOut, guests, today: todayISO() })
      : null;

  const editDates = () => {
    const params = { serviceId, slug, checkIn, checkOut, guests, startDate };
    const hasStep = navigation.getState().routes.some(r => r.name === 'DateGuests');
    if (hasStep) navigation.popTo('DateGuests', params);
    else navigation.navigate('DateGuests', params);
  };

  const submit = async () => {
    if (submitting || problem) return;
    setFailure(null);
    setSubmitting(true);
    try {
      const trimmed = notes.trim() || undefined;
      const body =
        kind === 'stay'
          ? { serviceId, checkIn, checkOut, guests, notes: trimmed }
          : kind === 'package'
            ? { serviceId, guests, notes: trimmed, scheduledDate: startDate ? `${startDate}T00:00:00.000Z` : undefined }
            : { serviceId, notes: trimmed };
      const booking = await bookingApi.createBooking(body);
      navigation.replace('BookingSuccess', { bookingId: booking.id, bookingNumber: booking.bookingNumber });
    } catch (e) {
      setFailure({ message: bookingErrorMessage(e), conflict: e instanceof ApiError && e.status === 409 });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen
      scroll
      topPadding={8}
      footer={
        <StickyFooterBar>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <View style={{ flex: 1 }} accessible accessibilityLabel={total ? `Total ${total}` : 'Price set by the host'}>
              <Text variant="heading" weight="extrabold" numberOfLines={1}>
                {total ?? formatCurrency(service.price, service.currency)}
              </Text>
              <Text variant="caption" color="textMuted" numberOfLines={2}>
                {total ? 'Total, paid to the host' : 'Price'}
              </Text>
            </View>
            <Button
              title="Request to book"
              size="lg"
              loading={submitting}
              disabled={submitting || notGuest || !!problem}
              haptic="medium"
              onPress={() => requireAuth(submit, 'Sign in to request this stay')}
            />
          </View>
        </StickyFooterBar>
      }>
      <View style={{ gap: 20 }}>
        <ServiceMini service={service} />

        <Section title="Your trip">
          {kind === 'stay' ? (
            <>
              <DatePair checkIn={checkIn} checkOut={checkOut} />
              {service.checkInTime || service.checkOutTime ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Clock size={16} color={colors.textMuted} />
                  <Text variant="caption" color="textMuted" style={{ flex: 1 }}>
                    {[service.checkInTime ? `Check-in from ${formatClock(service.checkInTime)}` : null, service.checkOutTime ? `check-out by ${formatClock(service.checkOutTime)}` : null]
                      .filter(Boolean)
                      .join(', ')}
                  </Text>
                </View>
              ) : null}
            </>
          ) : kind === 'package' ? (
            <Text variant="body">{startDate ? `Preferred start: ${formatDay(startDate, true)}` : 'No preferred start day. The host will suggest a date.'}</Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="body">{kind === 'package' ? plural(guests, 'person', 'people') : plural(guests, 'guest')}</Text>
            <Pressable
              onPress={editDates}
              accessibilityLabel={kind === 'stay' ? 'Change dates or guests' : 'Change details'}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={{ minHeight: 32, justifyContent: 'center' }}>
              <Text variant="label" color="primary" weight="bold">
                Change
              </Text>
            </Pressable>
          </View>
          {problem ? (
            <Text variant="bodySmall" color="danger" accessibilityRole="alert">
              {problem}
            </Text>
          ) : null}
        </Section>

        {rows ? (
          <Section title="Price">
            <PriceBreakdown rows={rows} />
          </Section>
        ) : null}

        <Section title="Note for the host" optional>
          <TextArea
            label="Special requests"
            value={notes}
            onChangeText={setNotes}
            maxLength={1000}
            placeholder="Arrival time, questions, anything the host should know"
            minHeight={96}
            hint={`${notes.length}/1000`}
          />
        </Section>

        {rules.length > 0 ? (
          <Section title="House rules" icon={ScrollText}>
            <View style={{ gap: 6 }}>
              {rules.map((r, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                  <Text variant="bodySmall" color="textMuted">
                    {'•'}
                  </Text>
                  <Text variant="bodySmall" style={{ flex: 1 }}>
                    {r}
                  </Text>
                </View>
              ))}
            </View>
          </Section>
        ) : null}

        {service.cancellationPolicy ? (
          <Section title={`Cancellation: ${CANCELLATION_LABEL[service.cancellationPolicy]}`} icon={ShieldCheck}>
            <Text variant="bodySmall">{CANCELLATION_TEXT[service.cancellationPolicy]}</Text>
            <Text variant="caption" color="textMuted">
              {CANCELLATION_NOTE}
            </Text>
          </Section>
        ) : null}

        {notGuest ? (
          <Notice tone="warning" text={`Hosts and admins cannot book. Sign in with a guest account to request this ${kind === 'package' ? 'trip' : 'stay'}.`} />
        ) : null}

        {failure ? (
          <View accessibilityRole="alert" accessibilityLiveRegion="assertive" style={{ gap: 10 }}>
            <Notice tone="danger" text={failure.message} />
            {failure.conflict ? <Button title="Choose other dates" variant="secondary" onPress={editDates} /> : null}
          </View>
        ) : null}

        <Text variant="caption" color="textMuted" align="center">
          Sending a request does not charge you. The host reviews it and confirms.
          {!isAuthenticated ? ' You will be asked to sign in first; your dates are kept.' : ''}
        </Text>
      </View>
    </Screen>
  );
}

function Section({ title, children, optional, icon: Icon }: { title: string; children: React.ReactNode; optional?: boolean; icon?: React.ComponentType<{ size?: number; color?: string }> }) {
  const { colors, radius } = useTheme();
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {Icon ? <Icon size={18} color={colors.primary} /> : null}
        <Text variant="subheading" weight="bold" accessibilityRole="header" style={{ flex: 1 }}>
          {title}
          {optional ? (
            <Text variant="bodySmall" color="textMuted">
              {'  '}optional
            </Text>
          ) : null}
        </Text>
      </View>
      {children}
    </View>
  );
}

function Notice({ tone, text }: { tone: 'warning' | 'danger'; text: string }) {
  const { colors, radius } = useTheme();
  const bg = tone === 'danger' ? colors.dangerSoft : colors.warningSoft;
  const fg = tone === 'danger' ? 'textOnDangerSoft' : 'textOnWarningSoft';
  return (
    <View style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.lg, backgroundColor: bg, alignItems: 'flex-start' }}>
      <AlertCircle size={18} color={colors[fg]} style={{ marginTop: 2 }} />
      <Text variant="bodySmall" color={fg} style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );
}

import type { Edge } from 'react-native-safe-area-context';
import React, { useRef, useState } from 'react';
import { Linking, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Clock, FileText, Mail, MessageCircle, Phone, ScrollText, ShieldCheck, Star } from 'lucide-react-native';
import * as bookingApi from '../../api/booking.api';
import * as chatApi from '../../api/chat.api';
import { PriceBreakdown } from '../../components/booking/PriceBreakdown';
import { ServiceImage } from '../../components/service/ServiceImage';
import { CancelSheet } from '../../components/trips/CancelSheet';
import { StatusTimeline } from '../../components/trips/StatusTimeline';
import { bookingPriceRows } from '../../components/trips/priceRows';
import {
  Avatar,
  Button,
  Card,
  Divider,
  ErrorState,
  ListRow,
  RatingStars,
  Screen,
  SectionHeader,
  Skeleton,
  StatusPill,
  StickyFooterBar,
  Text,
  useConfirm,
  useToast,
} from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { errorMessage } from '../../api/errors';
import { formatClock, formatDay, formatDateTime, spokenDay } from '../../lib/dates';
import { num, plural } from '../../lib/format';
import { PAYMENT_STATUS_LABEL, guestBookingActions } from '../../lib/status';
import { locationLine, refundNote } from '../../lib/stay';
import type { RootStackParamList, RootStackScreenProps } from '../../navigation/types';
import { useBadges } from '../../context/BadgeContext';
import { useTheme } from '../../theme';
import type { PaymentMethod } from '../../types';

const METHOD_LABEL: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  BANK_TRANSFER: 'Bank transfer',
  MOBILE_BANKING: 'Mobile banking',
  CARD: 'Card',
  ONLINE: 'Online',
};

function Fact({ label, value, spoken }: { label: string; value: string; spoken?: string }) {
  return (
    <View accessible accessibilityLabel={`${label}, ${spoken ?? value}`} style={{ flex: 1, minWidth: 120, gap: 2 }}>
      <Text variant="overline" color="textSubtle">
        {label}
      </Text>
      <Text variant="body" weight="semibold">
        {value}
      </Text>
    </View>
  );
}

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function BookingDetailScreen({ route }: RootStackScreenProps<'BookingDetail'>) {
  const { bookingId } = route.params;
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, radius } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const { refreshBadges } = useBadges();
  const { data: booking, loading, error, refetch, refresh, refreshing, setData } = useApi(() => bookingApi.getBookingById(bookingId), [bookingId]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [opening, setOpening] = useState(false);
  const busy = useRef(false);

  if (loading) {
    return (
      <Screen edges={PUSHED_EDGES} scroll topPadding={12}>
        <View style={{ gap: 12 }}>
          <Skeleton height={160} radius={16} />
          <Skeleton height={28} width="70%" />
          <Skeleton height={120} radius={16} />
          <Skeleton height={160} radius={16} />
        </View>
      </Screen>
    );
  }
  if (error || !booking) {
    return (
      <Screen edges={PUSHED_EDGES} scroll>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const b = booking;
  const actions = guestBookingActions(b.status);
  const service = b.service;
  const place = service ? locationLine({ area: service.area, city: service.city, country: undefined }) : '';
  const docs = b.documents ?? [];
  const checkInTime = formatClock(service?.checkInTime);
  const checkOutTime = formatClock(service?.checkOutTime);
  const refund = refundNote(service?.cancellationPolicy);

  const openChat = async () => {
    if (busy.current) return;
    busy.current = true;
    setOpening(true);
    try {
      const chat = await chatApi.getOrCreateChat(b.id);
      navigation.navigate('Thread', { chatId: chat.id, bookingId: b.id, title: b.agency?.name });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      busy.current = false;
      setOpening(false);
    }
  };

  const doCancel = async (reason: string) => {
    setCancelOpen(false);
    // Let the sheet finish closing before the dialog opens (two modals at once misbehave on iOS).
    await new Promise<void>(r => setTimeout(r, 350));
    const ok = await confirm({
      title: 'Cancel this booking?',
      message: `${service?.title ?? 'This booking'} will be cancelled and the dates released. This cannot be undone.`,
      confirmLabel: 'Cancel booking',
      cancelLabel: 'Keep booking',
      destructive: true,
    });
    if (!ok) return;
    setCancelling(true);
    try {
      const updated = await bookingApi.updateBookingStatus(b.id, 'CANCELLED', reason || undefined);
      setData(prev => (prev ? { ...prev, ...updated, service: prev.service, agency: prev.agency } : prev));
      toast.success('Booking cancelled');
      refreshBadges();
      refresh();
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setCancelling(false);
    }
  };

  const footer =
    actions.canReview && !b.review ? (
      <StickyFooterBar>
        <Button title="Write a review" icon={Star} size="lg" fullWidth onPress={() => navigation.navigate('Review', { bookingId: b.id, serviceTitle: service?.title })} />
      </StickyFooterBar>
    ) : b.status !== 'CANCELLED' && b.status !== 'REJECTED' && b.status !== 'REFUNDED' ? (
      <StickyFooterBar>
        <Button title="Message host" icon={MessageCircle} size="lg" fullWidth loading={opening} onPress={openChat} />
      </StickyFooterBar>
    ) : undefined;

  return (
    <Screen edges={PUSHED_EDGES} scroll topPadding={8} onRefresh={refresh} refreshing={refreshing} footer={footer} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 20 }}>
        <Card padding={0} onPress={service?.slug ? () => navigation.navigate('ServiceDetail', { slug: service.slug as string }) : undefined} accessibilityLabel={`${service?.title ?? 'Listing'}. View listing`}>
          <ServiceImage uri={service?.thumbnail} style={{ height: 150, width: '100%' }} />
          <View style={{ padding: 14, gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <StatusPill status={b.status} />
              <Text variant="caption" color="textMuted" selectable>
                {b.bookingNumber}
              </Text>
            </View>
            <Text variant="heading" accessibilityRole="header">
              {service?.title ?? 'Booking'}
            </Text>
            {place ? (
              <Text variant="bodySmall" color="textMuted">
                {place}
              </Text>
            ) : null}
          </View>
        </Card>

        {b.status === 'PENDING' ? (
          <View style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.lg, backgroundColor: colors.warningSoft }}>
            <Clock size={20} color={colors.textOnWarningSoft} />
            <Text variant="bodySmall" color="textOnWarningSoft" style={{ flex: 1 }}>
              Waiting for the host to confirm. Dayfuna does not charge anything yet.
            </Text>
          </View>
        ) : null}

        <Card>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
            <Fact label="Check-in" value={formatDay(b.checkIn, true)} spoken={spokenDay(b.checkIn)} />
            <Fact label="Check-out" value={formatDay(b.checkOut, true)} spoken={spokenDay(b.checkOut)} />
            {checkInTime ? <Fact label="Arrive from" value={checkInTime} /> : null}
            {checkOutTime ? <Fact label="Leave by" value={checkOutTime} /> : null}
            <Fact label="Guests" value={b.guests ? plural(b.guests, 'guest') : '-'} />
            <Fact label="Nights" value={b.nights ? String(b.nights) : '-'} />
          </View>
          {b.notes ? (
            <>
              <Divider style={{ marginVertical: 12 }} />
              <Text variant="overline" color="textSubtle">
                Your note
              </Text>
              <Text variant="bodySmall">{b.notes}</Text>
            </>
          ) : null}
        </Card>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Progress" />
          <Card>
            <StatusTimeline booking={b} />
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Price" />
          <Card>
            <PriceBreakdown rows={bookingPriceRows(b)} />
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Payment" />
          <Card padding={0}>
            {b.payment ? (
              <ListRow
                icon={ShieldCheck}
                title={`${PAYMENT_STATUS_LABEL[b.payment.status] ?? b.payment.status}: ${METHOD_LABEL[b.payment.method] ?? b.payment.method}`}
                subtitle={[b.payment.transactionId ? `Ref ${b.payment.transactionId}` : null, b.payment.paidAt ? formatDateTime(b.payment.paidAt) : null].filter(Boolean).join(' · ') || undefined}
                trailing={<Text variant="label" weight="bold">{num(b.payment.amount).toLocaleString('en-US')}</Text>}
              />
            ) : (
              <ListRow icon={ShieldCheck} title="No payment recorded" subtitle="Pay the host directly as agreed. Dayfuna does not take online payments yet." />
            )}
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Cancellation" />
          <Card padding={0}>
            <ListRow icon={ScrollText} title={refund.title} subtitle={refund.body} noChevron />
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Host" />
          <Card padding={0}>
            <ListRow
              leading={<Avatar name={b.agency?.name} uri={b.agency?.logo} size={40} />}
              title={b.agency?.name ?? 'Host'}
              subtitle={b.agency?.isVerified ? 'Verified host' : undefined}
              onPress={b.agency?.slug ? () => navigation.navigate('AgencyProfile', { slug: b.agency?.slug as string }) : undefined}
            />
            {b.agency?.phone ? <ListRow icon={Phone} title="Call host" subtitle={b.agency.phone} onPress={() => Linking.openURL(`tel:${b.agency?.phone}`)} noChevron /> : null}
            {b.agency?.email ? <ListRow icon={Mail} title="Email host" subtitle={b.agency.email} onPress={() => Linking.openURL(`mailto:${b.agency?.email}`)} noChevron /> : null}
            <ListRow icon={MessageCircle} title="Message host" subtitle="Ask about arrival, keys or house rules" onPress={openChat} />
          </Card>
        </View>

        <View style={{ gap: 8 }}>
          <SectionHeader title="Documents" />
          <Card padding={0}>
            <ListRow
              icon={FileText}
              title={docs.length > 0 ? `${plural(docs.length, 'document')} uploaded` : 'No documents yet'}
              subtitle={actions.canUpload ? 'Add ID or other papers the host asked for' : 'View uploaded files'}
              onPress={() => navigation.navigate('Documents', { bookingId: b.id })}
            />
          </Card>
        </View>

        {b.review ? (
          <View style={{ gap: 8 }}>
            <SectionHeader title="Your review" />
            <Card>
              <RatingStars value={b.review.rating} size={18} />
              {b.review.comment ? <Text variant="body" style={{ marginTop: 8 }}>{b.review.comment}</Text> : null}
              {b.review.reply ? (
                <View style={{ marginTop: 12, padding: 12, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }}>
                  <Text variant="label">Reply from the host</Text>
                  <Text variant="bodySmall" color="textMuted">{b.review.reply}</Text>
                </View>
              ) : null}
            </Card>
          </View>
        ) : null}

        {actions.canCancel ? (
          <Button title="Cancel booking" variant="ghost" loading={cancelling} onPress={() => setCancelOpen(true)} accessibilityHint="Asks for a reason, then confirms" />
        ) : null}
        {actions.mustContactHostToCancel ? (
          <View style={{ gap: 8, padding: 12, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }}>
            <Text variant="bodySmall" color="textMuted">
              The host has confirmed this booking, so only the host can cancel it. Message them if your plans have changed.
            </Text>
            <Button title="Message host to cancel" variant="secondary" icon={MessageCircle} loading={opening} onPress={openChat} />
          </View>
        ) : null}
      </View>
      <CancelSheet visible={cancelOpen} onClose={() => setCancelOpen(false)} onContinue={doCancel} policy={service?.cancellationPolicy} />
    </Screen>
  );
}

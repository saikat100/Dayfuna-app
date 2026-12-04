import type { Edge } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { Linking, PixelRatio, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Check,
  CreditCard,
  FileText,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Phone,
  ShieldAlert,
  UserX,
} from 'lucide-react-native';
import { bookingApi, chatApi } from '../../api';
import { ActionMenu } from '../../components/moderation/ActionMenu';
import {
  ReportSheet,
  type ReportTarget,
} from '../../components/moderation/ReportSheet';
import { useBlockUser } from '../../hooks/useBlockUser';
import { errorMessage } from '../../api/client';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  Divider,
  ErrorState,
  IconButton,
  ListRow,
  Screen,
  SectionHeader,
  Skeleton,
  StatusPill,
  StickyFooterBar,
  Badge,
  Text,
  TextArea,
  useConfirm,
  useToast,
} from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import {
  formatClock,
  formatDateRange,
  formatDateTime,
  formatDay,
  nightsBetween,
  todayISO,
} from '../../lib/dates';
import { formatCurrency, num, plural } from '../../lib/format';
import {
  completeBlockedNote,
  hostBookingActions,
  timingHint,
  type HostAction,
} from '../../lib/host';
import { PAYMENT_STATUS_LABEL, PAYMENT_STATUS_TONE } from '../../lib/status';
import { priceBreakdown, quoteStay } from '../../lib/stay';
import type {
  RootStackParamList,
  RootStackScreenProps,
} from '../../navigation/types';
import { useTheme } from '../../theme';

const day = (v?: string | null) => (v ? String(v).slice(0, 10) : '');

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}
    >
      <Text variant="bodySmall" color="textMuted">
        {label}
      </Text>
      <Text
        variant="bodySmall"
        weight="semibold"
        style={{ flexShrink: 1, textAlign: 'right' }}
      >
        {value}
      </Text>
    </View>
  );
}

const STACK_EDGES: Edge[] = ['left', 'right', 'bottom'];

/** Host view of one booking: guest, stay, price, payment, documents, and the allowed next steps. */
export function HostBookingDetailScreen({
  route,
}: RootStackScreenProps<'HostBookingDetail'>) {
  // Deep links deliver params as strings.
  const bookingId = Number(route.params.bookingId);
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useTheme();
  const confirm = useConfirm();
  const toast = useToast();
  const {
    data: booking,
    loading,
    error,
    refetch,
    refresh,
    refreshing,
    setData,
  } = useApi(() => bookingApi.getBookingById(bookingId), [bookingId]);
  const [busy, setBusy] = useState<string | null>(null);
  const [reasonFor, setReasonFor] = useState<HostAction | null>(null);
  const [reason, setReason] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  const [moreOpen, setMoreOpen] = useState(false);
  const [guestMenu, setGuestMenu] = useState(false);
  const [reporting, setReporting] = useState<ReportTarget | null>(null);
  const blockUser = useBlockUser();
  const today = todayISO();
  const actions = useMemo(
    () =>
      booking
        ? hostBookingActions(booking.status, {
            checkIn: booking.checkIn,
            today,
          })
        : [],
    [booking, today],
  );
  // At large text sizes two stacked buttons eat a quarter of the screen: keep one button and tuck the rest into a menu.
  const compactBar = PixelRatio.getFontScale() > 1.2;

  const apply = async (action: HostAction, why?: string) => {
    if (!booking) return;
    setBusy(action.key);
    try {
      const updated = await bookingApi.updateBookingStatus(
        booking.id,
        action.status,
        why,
      );
      setData(prev =>
        prev
          ? {
              ...prev,
              ...updated,
              user: prev.user ?? updated.user,
              documents: prev.documents,
            }
          : updated,
      );
      toast.success(
        action.key === 'confirm'
          ? 'Booking confirmed.'
          : action.key === 'decline'
          ? 'Request declined.'
          : action.key === 'cancel'
          ? 'Booking cancelled.'
          : action.key === 'start'
          ? 'Marked as checked in.'
          : 'Stay completed.',
      );
      setReasonFor(null);
      setReason('');
    } catch (e) {
      const status = (e as { status?: number })?.status;
      toast.error(
        status === 422 || status === 409
          ? `${errorMessage(e)} Pull down to see the latest status.`
          : errorMessage(e),
      );
      if (status === 422 || status === 409) refresh();
    } finally {
      setBusy(null);
    }
  };

  const run = async (action: HostAction) => {
    if (action.asksReason) {
      setReason('');
      setReasonFor(action);
      return;
    }
    const ok = await confirm({
      title: action.confirmTitle,
      message: action.confirmMessage,
      confirmLabel: action.label,
      cancelLabel: 'Not now',
    });
    if (ok) apply(action);
  };

  const openChat = async () => {
    if (!booking) return;
    setChatBusy(true);
    try {
      const chatId =
        booking.chat?.id ?? (await chatApi.getOrCreateChat(booking.id)).id;
      navigation.navigate('Thread', {
        chatId,
        bookingId: booking.id,
        title: booking.user?.name,
      });
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setChatBusy(false);
    }
  };

  if (loading) {
    return (
      <Screen scroll edges={STACK_EDGES} topPadding={12}>
        <View
          style={{ gap: 12 }}
          accessibilityRole="progressbar"
          accessibilityLabel="Loading booking"
        >
          <Skeleton height={96} radius={16} />
          <Skeleton height={140} radius={16} />
          <Skeleton height={160} radius={16} />
        </View>
      </Screen>
    );
  }
  if (error || !booking) {
    return (
      <Screen edges={STACK_EDGES}>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const ci = day(booking.checkIn);
  const co = day(booking.checkOut);
  const isStayBooking = !!ci && !!co;
  const nights = isStayBooking ? booking.nights ?? nightsBetween(ci, co) : 0;
  const lines = isStayBooking
    ? priceBreakdown(
        quoteStay(
          {
            price: booking.nightlyRate ?? booking.service?.price ?? 0,
            cleaningFee: booking.cleaningFee,
          },
          nights,
        ),
        booking.currency,
      )
    : [];
  const hint = timingHint(booking, todayISO());
  const guest = booking.user;
  const docs = booking.documents ?? [];
  const pay = booking.payment;
  const primary = actions.find(a => a.primary);
  const secondary = actions.filter(a => !a.primary);

  const completeNote = completeBlockedNote(
    booking.status,
    { checkIn: booking.checkIn, today },
    iso => formatDay(iso, true),
  );
  const footer = actions.length ? (
    <StickyFooterBar>
      <View
        style={
          compactBar
            ? { flexDirection: 'row', alignItems: 'center', gap: 8 }
            : { gap: 8 }
        }
      >
        {primary ? (
          <View style={compactBar ? { flex: 1 } : undefined}>
            <Button
              title={primary.label}
              fullWidth
              size="md"
              icon={Check}
              loading={busy === primary.key}
              disabled={!!busy}
              onPress={() => run(primary)}
            />
          </View>
        ) : null}
        {secondary.length > 0 && compactBar ? (
          <IconButton
            icon={MoreHorizontal}
            variant="soft"
            accessibilityLabel="More actions"
            accessibilityHint={secondary.map(a => a.label).join(', ')}
            disabled={!!busy}
            onPress={() => setMoreOpen(true)}
          />
        ) : null}
        {!compactBar
          ? secondary.map(a => (
              <Button
                key={a.key}
                title={a.label}
                variant={a.destructive ? 'destructive' : 'ghost'}
                size="md"
                fullWidth
                disabled={!!busy}
                loading={busy === a.key}
                onPress={() => run(a)}
              />
            ))
          : null}
      </View>
    </StickyFooterBar>
  ) : undefined;

  return (
    <Screen
      scroll
      edges={STACK_EDGES}
      topPadding={8}
      onRefresh={refresh}
      refreshing={refreshing}
      footer={footer}
      contentContainerStyle={{ paddingBottom: 32 }}
    >
      <View style={{ gap: 16 }}>
        <Card>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 12,
            }}
          >
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="heading">
                {booking.service?.title ?? 'Booking'}
              </Text>
              <Text variant="caption" color="textMuted" selectable>
                {booking.bookingNumber}
              </Text>
            </View>
            <StatusPill status={booking.status} />
          </View>
          {hint ? (
            <Text
              variant="label"
              color="primary"
              weight="bold"
              style={{ marginTop: 8 }}
            >
              {hint}
            </Text>
          ) : null}
          {completeNote ? (
            <Text
              variant="bodySmall"
              color="textMuted"
              style={{ marginTop: 6 }}
            >
              {completeNote}
            </Text>
          ) : null}
          {booking.status === 'CANCELLED' || booking.status === 'REJECTED' ? (
            <View style={{ marginTop: 10 }}>
              <Text variant="label" color="danger" weight="bold">
                {booking.cancelledAt
                  ? `Cancelled ${formatDateTime(booking.cancelledAt)}`
                  : 'Cancelled'}
              </Text>
              {booking.cancellationReason ? (
                <Text variant="bodySmall" color="textMuted">
                  Reason: {booking.cancellationReason}
                </Text>
              ) : null}
            </View>
          ) : null}
        </Card>

        <Card>
          <View style={{ gap: 12 }}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}
            >
              <Avatar name={guest?.name} uri={guest?.avatar} size={52} />
              <View style={{ flex: 1 }}>
                <Text variant="subheading">{guest?.name ?? 'Guest'}</Text>
                <Text variant="caption" color="textMuted">
                  Guest
                </Text>
              </View>
              {guest?.id ? (
                <IconButton
                  icon={MoreHorizontal}
                  accessibilityLabel="Guest options"
                  accessibilityHint="Report or block this guest"
                  onPress={() => setGuestMenu(true)}
                />
              ) : null}
            </View>
            <Button
              title="Message guest"
              variant="secondary"
              icon={MessageCircle}
              fullWidth
              loading={chatBusy}
              onPress={openChat}
            />
            {guest?.phone ? (
              <ListRow
                title={guest.phone}
                subtitle="Call guest"
                icon={Phone}
                onPress={() => Linking.openURL(`tel:${guest.phone}`)}
                accessibilityLabel={`Call ${guest.name} on ${guest.phone}`}
                style={{ paddingHorizontal: 0 }}
              />
            ) : null}
            {guest?.email ? (
              <ListRow
                title={guest.email}
                subtitle="Email guest"
                icon={Mail}
                onPress={() => Linking.openURL(`mailto:${guest.email}`)}
                accessibilityLabel={`Email ${guest.name} at ${guest.email}`}
                style={{ paddingHorizontal: 0 }}
              />
            ) : null}
          </View>
        </Card>

        <Card>
          <View style={{ gap: 10 }}>
            <Text variant="heading" accessibilityRole="header">
              {isStayBooking ? 'Stay' : 'Trip'}
            </Text>
            {isStayBooking ? (
              <>
                <Row label="Dates" value={formatDateRange(ci, co)} />
                <Row
                  label="Check-in"
                  value={`${formatDay(ci, true)}${
                    booking.service?.checkInTime
                      ? `, from ${formatClock(booking.service.checkInTime)}`
                      : ''
                  }`}
                />
                <Row
                  label="Check-out"
                  value={`${formatDay(co, true)}${
                    booking.service?.checkOutTime
                      ? `, by ${formatClock(booking.service.checkOutTime)}`
                      : ''
                  }`}
                />
                <Row label="Length" value={plural(nights, 'night')} />
              </>
            ) : booking.scheduledDate ? (
              <Row
                label="Preferred start"
                value={formatDay(booking.scheduledDate, true)}
              />
            ) : null}
            {booking.guests ? (
              <Row label="Guests" value={String(booking.guests)} />
            ) : null}
            <Row label="Requested" value={formatDateTime(booking.createdAt)} />
            {booking.notes ? (
              <>
                <Divider />
                <Text variant="label" color="textMuted">
                  Note from the guest
                </Text>
                <Text variant="body">{booking.notes}</Text>
              </>
            ) : null}
          </View>
        </Card>

        <Card>
          <View style={{ gap: 10 }}>
            <Text variant="heading" accessibilityRole="header">
              Price
            </Text>
            {lines.length ? (
              lines.map(l => (
                <View
                  key={l.key}
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <Text
                    variant={l.strong ? 'subheading' : 'bodySmall'}
                    color={l.strong ? 'text' : 'textMuted'}
                    style={{ flexShrink: 1 }}
                  >
                    {l.label}
                  </Text>
                  <Text
                    variant={l.strong ? 'subheading' : 'bodySmall'}
                    weight={l.strong ? 'bold' : 'semibold'}
                  >
                    {l.amount}
                  </Text>
                </View>
              ))
            ) : (
              <Row
                label="Total"
                value={formatCurrency(booking.totalAmount, booking.currency)}
              />
            )}
            {booking.commission ? (
              <>
                <Divider />
                <Row
                  label={`Dayfuna commission (${booking.commission.rate}%)`}
                  value={`- ${formatCurrency(
                    booking.commission.amount,
                    booking.currency,
                  )}`}
                />
                <Row
                  label="Your payout"
                  value={formatCurrency(
                    num(booking.totalAmount) - num(booking.commission.amount),
                    booking.currency,
                  )}
                />
              </>
            ) : null}
          </View>
        </Card>

        <Card>
          <View style={{ gap: 10 }}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <CreditCard size={20} color={colors.primary} />
              <Text variant="heading" accessibilityRole="header">
                Payment
              </Text>
            </View>
            {pay ? (
              <>
                <View style={{ alignSelf: 'flex-start' }}>
                  <Badge
                    label={PAYMENT_STATUS_LABEL[pay.status]}
                    tone={PAYMENT_STATUS_TONE[pay.status]}
                  />
                </View>
                <Row
                  label="Method"
                  value={pay.method
                    .replace(/_/g, ' ')
                    .toLowerCase()
                    .replace(/^\w/, c => c.toUpperCase())}
                />
                <Row
                  label="Amount"
                  value={formatCurrency(pay.amount, pay.currency)}
                />
                {pay.paidAt ? (
                  <Row label="Paid" value={formatDateTime(pay.paidAt)} />
                ) : null}
                {pay.transactionId ? (
                  <Row label="Reference" value={pay.transactionId} />
                ) : null}
              </>
            ) : (
              <Text variant="bodySmall" color="textMuted">
                No payment recorded yet. Stays are settled outside the app.
              </Text>
            )}
          </View>
        </Card>

        <View>
          <SectionHeader title="Guest documents" />
          <Card padding={0} variant="outlined" style={{ marginTop: 8 }}>
            {docs.length === 0 ? (
              <Text
                variant="bodySmall"
                color="textMuted"
                style={{ padding: 16 }}
              >
                The guest has not uploaded any documents.
              </Text>
            ) : (
              docs.map(d => (
                <ListRow
                  key={d.id}
                  title={d.name}
                  subtitle={`${
                    d.fileType.split('/').pop()?.toUpperCase() ?? 'File'
                  }${d.isRequired ? ' · Required' : ''}`}
                  icon={FileText}
                  onPress={() =>
                    Linking.openURL(d.fileUrl).catch(() =>
                      toast.error('Could not open this document.'),
                    )
                  }
                  accessibilityLabel={`Open ${d.name}`}
                />
              ))
            )}
          </Card>
        </View>
      </View>

      <ActionMenu
        visible={guestMenu}
        onClose={() => setGuestMenu(false)}
        title={guest?.name ?? 'Guest'}
        actions={[
          {
            key: 'report',
            label: `Report ${guest?.name ?? 'guest'}`,
            icon: ShieldAlert,
            onPress: () =>
              setReporting({
                type: 'USER',
                id: guest?.id as number,
                label: guest?.name ?? 'this guest',
              }),
          },
          {
            key: 'block',
            label: `Block ${guest?.name ?? 'guest'}`,
            icon: UserX,
            destructive: true,
            onPress: () => {
              blockUser(guest?.id as number, guest?.name);
            },
          },
        ]}
      />
      <ReportSheet target={reporting} onClose={() => setReporting(null)} />

      <BottomSheet
        visible={moreOpen}
        onClose={() => setMoreOpen(false)}
        title="More actions"
      >
        <View>
          {secondary.map(a => (
            <ListRow
              key={a.key}
              title={a.label}
              destructive={a.destructive}
              noChevron
              onPress={() => {
                setMoreOpen(false);
                setTimeout(() => run(a), 350);
              }}
            />
          ))}
        </View>
      </BottomSheet>

      <BottomSheet
        visible={!!reasonFor}
        onClose={() => (busy ? undefined : setReasonFor(null))}
        title={reasonFor?.confirmTitle}
        footer={
          reasonFor ? (
            <View style={{ gap: 8 }}>
              <Button
                title={reasonFor.label}
                variant="destructive"
                fullWidth
                loading={busy === reasonFor.key}
                onPress={() => apply(reasonFor, reason.trim() || undefined)}
              />
              <Button
                title="Go back"
                variant="ghost"
                fullWidth
                disabled={!!busy}
                onPress={() => setReasonFor(null)}
              />
            </View>
          ) : undefined
        }
      >
        <View style={{ gap: 12 }}>
          <Text variant="body" color="textMuted">
            {reasonFor?.confirmMessage}
          </Text>
          <TextArea
            label="Reason (optional)"
            value={reason}
            onChangeText={setReason}
            maxLength={500}
            placeholder="For example: the apartment is under maintenance on those dates"
            minHeight={96}
            hint={`${reason.length}/500`}
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

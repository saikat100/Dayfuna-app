import type { Edge } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Lock, Trash2 } from 'lucide-react-native';
import { serviceApi } from '../../api';
import { errorMessage } from '../../api/client';
import { HostCalendar } from '../../components/host/HostCalendar';
import { Button, Card, ErrorState, Input, ListRow, Screen, SectionHeader, Skeleton, Text, useConfirm, useToast } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { addDays, formatDay, spokenDay, todayISO } from '../../lib/dates';
import { plural } from '../../lib/format';
import { blockRangeText, inclusiveDays, mergeUnavailable, rangeHitsBooking } from '../../lib/host';
import type { RootStackScreenProps } from '../../navigation/types';
import type { ISODate, ServiceBlock, UnavailableRange } from '../../types';

interface Data {
  blocks: ServiceBlock[];
  bookings: UnavailableRange[];
}

const STACK_EDGES: Edge[] = ['left', 'right', 'bottom'];

/** Per-listing calendar: guest bookings (read only) and dates the host blocks or reopens. */
export function AvailabilityScreen({ route }: RootStackScreenProps<'Availability'>) {
  const serviceId = Number(route.params.serviceId);
  const toast = useToast();
  const confirm = useConfirm();
  const today = todayISO();
  const { data, loading, error, refetch, refresh, refreshing, setData } = useApi<Data>(async () => {
    const [blocks, av] = await Promise.all([serviceApi.getServiceBlocks(serviceId), serviceApi.getServiceAvailability(serviceId, today, addDays(today, 540))]);
    return { blocks, bookings: av.unavailable.filter(r => r.type === 'booking') };
  }, [serviceId]);

  const [start, setStart] = useState<ISODate | null>(null);
  const [end, setEnd] = useState<ISODate | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<number | null>(null);

  const ranges = useMemo(() => (data ? mergeUnavailable(data.bookings, data.blocks) : []), [data]);
  const lo = start && end ? (start < end ? start : end) : start;
  const hi = start && end ? (start < end ? end : start) : start;
  const fmt = (iso: ISODate) => formatDay(iso);

  const pick = (iso: ISODate) => {
    setFormError(null);
    if (!start || (start && end)) {
      setStart(iso);
      setEnd(null);
      return;
    }
    const a = iso < start ? iso : start;
    const b = iso < start ? start : iso;
    if (rangeHitsBooking(a, b, ranges)) {
      setFormError('That range includes nights a guest has booked. Pick dates between bookings.');
      setStart(iso);
      setEnd(null);
      return;
    }
    setStart(a);
    setEnd(b);
  };

  const clear = () => {
    setStart(null);
    setEnd(null);
    setReason('');
    setFormError(null);
  };

  const block = async () => {
    if (!lo || !hi) return;
    setSaving(true);
    setFormError(null);
    try {
      const created = await serviceApi.createServiceBlock(serviceId, { startDate: lo, endDate: hi, reason: reason.trim() || undefined });
      setData(prev => (prev ? { ...prev, blocks: [...prev.blocks, { ...created, startDate: lo, endDate: hi }] } : prev));
      toast.success(`Blocked ${blockRangeText(lo, hi, fmt)}.`);
      clear();
    } catch (e) {
      const status = (e as { status?: number })?.status;
      setFormError(status === 409 ? 'Those dates overlap a guest booking, so they cannot be blocked.' : errorMessage(e));
      if (status === 409) refresh();
    } finally {
      setSaving(false);
    }
  };

  const unblock = async (b: ServiceBlock) => {
    const ok = await confirm({
      title: 'Open these dates again?',
      message: `${blockRangeText(b.startDate, b.endDate, fmt)} will be bookable by guests again.`,
      confirmLabel: 'Open dates',
      cancelLabel: 'Keep blocked',
    });
    if (!ok) return;
    setRemovingId(b.id);
    try {
      await serviceApi.deleteServiceBlock(serviceId, b.id);
      setData(prev => (prev ? { ...prev, blocks: prev.blocks.filter(x => x.id !== b.id) } : prev));
      toast.success('Dates are open for booking again.');
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setRemovingId(null);
    }
  };

  const blockCovering = (iso: ISODate) => data?.blocks.find(b => iso >= b.startDate && iso <= b.endDate);

  if (loading) {
    return (
      <Screen scroll edges={STACK_EDGES} topPadding={12}>
        <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Loading calendar">
          <Skeleton height={380} radius={16} />
          <Skeleton height={100} radius={16} />
        </View>
      </Screen>
    );
  }
  if (error || !data) {
    return (
      <Screen edges={STACK_EDGES}>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const upcoming = data.blocks.filter(b => b.endDate >= today).sort((a, b) => a.startDate.localeCompare(b.startDate));
  return (
    <Screen scroll edges={STACK_EDGES} topPadding={8} onRefresh={refresh} refreshing={refreshing} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 16 }}>
        {route.params.title ? (
          <Text variant="heading" numberOfLines={2}>
            {route.params.title}
          </Text>
        ) : null}
        <Text variant="bodySmall" color="textMuted">
          Tap a start day, then an end day to block that range. Guest bookings cannot be changed here.
        </Text>
        <Card variant="outlined">
          <HostCalendar
            ranges={ranges}
            start={start}
            end={end}
            onPickDay={pick}
            onPickBlocked={iso => {
              const b = blockCovering(iso);
              if (b) unblock(b);
            }}
          />
        </Card>

        {lo && hi ? (
          <Card style={{ gap: 12 }}>
            <View accessibilityLiveRegion="polite">
              <Text variant="subheading">{blockRangeText(lo, hi, iso => formatDay(iso, true))}</Text>
              <Text variant="caption" color="textMuted" accessibilityLabel={`${plural(inclusiveDays(lo, hi), 'night')} from ${spokenDay(lo)}`}>
                {plural(inclusiveDays(lo, hi), 'night')} to block
              </Text>
            </View>
            <Input label="Reason (optional)" value={reason} onChangeText={setReason} maxLength={300} placeholder="Maintenance, family visit" hint="Only you see this." returnKeyType="done" />
            {formError ? (
              <Text variant="bodySmall" color="danger" accessibilityLiveRegion="polite">
                {formError}
              </Text>
            ) : null}
            <Button title="Block these dates" icon={Lock} loading={saving} fullWidth onPress={block} />
            <Button title="Clear selection" variant="ghost" fullWidth disabled={saving} onPress={clear} />
          </Card>
        ) : start ? (
          <Text variant="bodySmall" color="textMuted" accessibilityLiveRegion="polite">
            Start: {formatDay(start, true)}. Now tap the last day to block (or the same day for one night).
            {'  '}
          </Text>
        ) : null}
        {!lo && formError ? (
          <Text variant="bodySmall" color="danger" accessibilityLiveRegion="polite">
            {formError}
          </Text>
        ) : null}
        {start && !end ? <Button title="Block just this day" variant="secondary" onPress={() => setEnd(start)} /> : null}

        <View style={{ gap: 8 }}>
          <SectionHeader title="Blocked dates" subtitle={upcoming.length ? undefined : 'Nothing blocked'} />
          {upcoming.length > 0 ? (
            <Card padding={0} variant="outlined">
              {upcoming.map(b => (
                <ListRow
                  key={b.id}
                  title={blockRangeText(b.startDate, b.endDate, fmt)}
                  subtitle={b.reason || plural(inclusiveDays(b.startDate, b.endDate), 'night')}
                  icon={Lock}
                  noChevron
                  trailing={<Button title="Open" size="sm" variant="ghost" icon={Trash2} loading={removingId === b.id} onPress={() => unblock(b)} accessibilityLabel={`Open ${blockRangeText(b.startDate, b.endDate, fmt)} for booking again`} />}
                />
              ))}
            </Card>
          ) : null}
        </View>
      </View>
    </Screen>
  );
}

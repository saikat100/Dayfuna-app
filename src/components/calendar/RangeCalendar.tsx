import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { parseISODate, spokenDay, todayISO } from '../../lib/dates';
import {
  dayStatus,
  isNightTaken,
  monthGrid,
  normalizeRanges,
  selectDate,
  type DayStatus,
  type RangeRules,
} from '../../lib/explore';
import { useTheme } from '../../theme';
import type { ISODate, UnavailableRange } from '../../types';
import { IconButton, Pressable, Text } from '../ui';

const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_AHEAD = 12;

export interface RangeCalendarProps {
  checkIn: ISODate | null;
  checkOut: ISODate | null;
  onChange: (next: { checkIn: ISODate | null; checkOut: ISODate | null }) => void;
  unavailable?: UnavailableRange[];
  minNights?: number;
  maxNights?: number | null;
  /** `single` picks one day (travel package start date) and ignores night rules. */
  mode?: 'range' | 'single';
  /** First month shown (any day in it). Defaults to the check-in month or today's. */
  initialMonth?: ISODate;
  /** Show the Selected / Taken legend. */
  legend?: boolean;
}

/**
 * One-month calendar with previous/next controls, used by the booking flow and
 * the filters sheet. Taken nights come from `/services/:id/availability` and
 * cannot be crossed; the rules (min/max nights) are explained when a tap is refused.
 */
export function RangeCalendar({
  checkIn,
  checkOut,
  onChange,
  unavailable,
  minNights = 1,
  maxNights = null,
  mode = 'range',
  initialMonth,
  legend = true,
}: RangeCalendarProps) {
  const { colors, minTouch } = useTheme();
  const today = todayISO();
  const ranges = useMemo(() => normalizeRanges(unavailable), [unavailable]);
  const rules: RangeRules = useMemo(() => ({ today, unavailable: ranges, minNights, maxNights }), [today, ranges, minNights, maxNights]);

  const start = parseISODate(initialMonth ?? checkIn ?? today);
  const todayDate = parseISODate(today);
  const [offset, setOffset] = useState(() => Math.max(0, (start.getFullYear() - todayDate.getFullYear()) * 12 + start.getMonth() - todayDate.getMonth()));
  const [message, setMessage] = useState<string | null>(null);

  const view = new Date(todayDate.getFullYear(), todayDate.getMonth() + offset, 1);
  const year = view.getFullYear();
  const monthIndex = view.getMonth();
  const weeks = useMemo(() => monthGrid(year, monthIndex), [year, monthIndex]);
  const cell = Math.max(minTouch, 44);

  const onTap = (iso: ISODate) => {
    if (mode === 'single') {
      if (iso < today) return;
      setMessage(null);
      onChange({ checkIn: iso, checkOut: null });
      return;
    }
    const res = selectDate({ checkIn, checkOut }, iso, rules);
    setMessage(res.message ?? null);
    onChange({ checkIn: res.checkIn, checkOut: res.checkOut });
  };

  const statusLabel = (iso: ISODate, status: DayStatus, taken: boolean) => {
    const base = spokenDay(iso);
    switch (status) {
      case 'start':
        return `${base}, check-in`;
      case 'end':
        return `${base}, check-out`;
      case 'inRange':
        return `${base}, in your stay`;
      case 'past':
        return `${base}, unavailable`;
      case 'taken':
        return `${base}, already booked`;
      case 'blockedCheckout':
        return `${base}, cannot be your check-out`;
      default:
        return taken ? `${base}, check-out only` : base;
    }
  };

  return (
    <View accessibilityLabel={`Calendar, ${MONTHS_LONG[monthIndex]} ${year}`}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton
          icon={ChevronLeft}
          accessibilityLabel="Previous month"
          disabled={offset <= 0}
          style={{ opacity: offset <= 0 ? 0.3 : 1 }}
          onPress={() => setOffset(o => Math.max(0, o - 1))}
        />
        <Text variant="subheading" weight="bold" accessibilityRole="header" accessibilityLiveRegion="polite">
          {MONTHS_LONG[monthIndex]} {year}
        </Text>
        <IconButton
          icon={ChevronRight}
          accessibilityLabel="Next month"
          disabled={offset >= MONTHS_AHEAD}
          style={{ opacity: offset >= MONTHS_AHEAD ? 0.3 : 1 }}
          onPress={() => setOffset(o => Math.min(MONTHS_AHEAD, o + 1))}
        />
      </View>

      <View style={{ flexDirection: 'row', marginTop: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map(w => (
          <View key={w} style={{ flex: 1, alignItems: 'center', paddingVertical: 6 }}>
            <Text variant="caption" color="textMuted" weight="semibold" maxScale={1.2}>
              {w}
            </Text>
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={wi} style={{ flexDirection: 'row' }}>
          {week.map((iso, di) => {
            if (!iso) return <View key={di} style={{ flex: 1, height: cell }} />;
            const status = mode === 'single' ? singleStatus(iso, checkIn, today) : dayStatus(iso, { checkIn, checkOut }, rules);
            const taken = mode === 'range' && isNightTaken(iso, ranges);
            const selected = status === 'start' || status === 'end';
            const disabled = status === 'past' || status === 'taken' || status === 'blockedCheckout';
            const inBand = status === 'inRange' || (status === 'start' && !!checkOut) || (status === 'end' && !!checkIn);
            const isToday = iso === today;
            return (
              <View key={di} style={{ flex: 1, height: cell, alignItems: 'center', justifyContent: 'center' }}>
                {inBand ? (
                  <View
                    style={{
                      position: 'absolute',
                      top: 3,
                      bottom: 3,
                      left: status === 'start' ? '50%' : 0,
                      right: status === 'end' ? '50%' : 0,
                      backgroundColor: colors.primarySoft,
                    }}
                  />
                ) : null}
                <Pressable
                  disabled={disabled}
                  noFeedback
                  haptic={selected ? undefined : 'selection'}
                  onPress={() => onTap(iso)}
                  accessibilityLabel={statusLabel(iso, status, taken)}
                  accessibilityState={{ disabled, selected }}
                  style={{
                    width: cell - 4,
                    height: cell - 6,
                    borderRadius: (cell - 6) / 2,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: selected ? colors.primary : 'transparent',
                    borderWidth: isToday && !selected ? 1.5 : 0,
                    borderColor: colors.primary,
                  }}>
                  <Text
                    variant="bodySmall"
                    weight={selected || status === 'inRange' ? 'bold' : 'medium'}
                    maxScale={1.2}
                    color={selected ? 'textOnPrimary' : status === 'inRange' ? 'textOnPrimarySoft' : disabled ? 'textSubtle' : 'text'}
                    style={{ textDecorationLine: status === 'taken' || (taken && disabled) ? 'line-through' : 'none', opacity: status === 'past' ? 0.55 : 1 }}>
                    {Number(iso.slice(8))}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}

      {message ? (
        <Text variant="bodySmall" color="danger" accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ marginTop: 8 }}>
          {message}
        </Text>
      ) : null}

      {legend && mode === 'range' ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginTop: 12 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <LegendDot color={colors.primary} label="Your dates" />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Text variant="caption" color="textSubtle" style={{ textDecorationLine: 'line-through' }}>
              12
            </Text>
            <Text variant="caption" color="textMuted">
              Already taken
            </Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function singleStatus(iso: ISODate, picked: ISODate | null, today: ISODate): DayStatus {
  if (picked && iso === picked) return 'start';
  return iso < today ? 'past' : 'available';
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: color }} />
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}

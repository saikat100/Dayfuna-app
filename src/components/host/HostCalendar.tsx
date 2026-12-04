import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { monthLabel, spokenDay, toISODate, weekdayIndex, daysInMonth, todayISO, parseISODate } from '../../lib/dates';
import { dayState, type HostDayState } from '../../lib/host';
import { useTheme } from '../../theme';
import type { ISODate, UnavailableRange } from '../../types';
import { IconButton, Pressable, Text } from '../ui';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const STATE_WORD: Record<HostDayState, string> = { free: 'available', booked: 'booked by a guest', blocked: 'blocked', past: 'past' };

export interface HostCalendarProps {
  ranges: UnavailableRange[];
  start: ISODate | null;
  end: ISODate | null;
  /** Called with the tapped free day. Booked and past days are not tappable. */
  onPickDay: (iso: ISODate) => void;
  /** Called when a blocked day is tapped (to show its reason / unblock). */
  onPickBlocked?: (iso: ISODate) => void;
}

/** Month calendar for hosts: booked nights (teal), blocked nights (hatched marigold), selection range. */
export function HostCalendar({ ranges, start, end, onPickDay, onPickBlocked }: HostCalendarProps) {
  const { colors, radius } = useTheme();
  const today = todayISO();
  const base = parseISODate(today);
  const [offset, setOffset] = useState(0);
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const year = first.getFullYear();
  const month = first.getMonth();

  const cells = useMemo(() => {
    const lead = weekdayIndex(toISODate(first));
    const total = daysInMonth(year, month);
    const out: Array<ISODate | null> = Array(lead).fill(null);
    for (let d = 1; d <= total; d++) out.push(toISODate(new Date(year, month, d)));
    while (out.length % 7 !== 0) out.push(null);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month]);

  const lo = start && end ? (start < end ? start : end) : start;
  const hi = start && end ? (start < end ? end : start) : start;

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <IconButton icon={ChevronLeft} accessibilityLabel="Previous month" disabled={offset === 0} onPress={() => setOffset(o => Math.max(0, o - 1))} />
        <Text variant="subheading" accessibilityRole="header" accessibilityLiveRegion="polite">
          {monthLabel(year, month)}
        </Text>
        <IconButton icon={ChevronRight} accessibilityLabel="Next month" disabled={offset >= 18} onPress={() => setOffset(o => o + 1)} />
      </View>
      <View style={{ flexDirection: 'row' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {WEEKDAYS.map((w, i) => (
          <View key={i} style={{ flex: 1, alignItems: 'center', paddingVertical: 4 }}>
            <Text variant="caption" color="textMuted" weight="semibold" maxScale={1.1}>
              {w}
            </Text>
          </View>
        ))}
      </View>
      {Array.from({ length: cells.length / 7 }).map((_, row) => (
        <View key={row} style={{ flexDirection: 'row' }}>
          {cells.slice(row * 7, row * 7 + 7).map((iso, col) => {
            if (!iso) return <View key={col} style={{ flex: 1, height: 48 }} />;
            const state = dayState(iso, ranges, today);
            const inSel = !!lo && !!hi && iso >= lo && iso <= hi;
            const edge = iso === lo || iso === hi;
            const isToday = iso === today;
            const disabled = state === 'booked' || state === 'past';
            let bg: string = 'transparent';
            let fg: 'text' | 'textSubtle' | 'textOnPrimary' | 'textOnPrimarySoft' | 'textOnActionSoft' = 'text';
            if (state === 'booked') {
              bg = colors.primarySoft;
              fg = 'textOnPrimarySoft';
            } else if (state === 'blocked') {
              bg = colors.actionSoft;
              fg = 'textOnActionSoft';
            } else if (state === 'past') fg = 'textSubtle';
            if (inSel) {
              bg = edge ? colors.primary : colors.primarySoft;
              fg = edge ? 'textOnPrimary' : 'textOnPrimarySoft';
            }
            const label = `${spokenDay(iso)}, ${inSel ? 'selected' : STATE_WORD[state]}`;
            return (
              <View key={col} style={{ flex: 1, height: 48, padding: 2 }}>
                <Pressable
                  disabled={disabled}
                  onPress={() => (state === 'blocked' && !inSel && onPickBlocked ? onPickBlocked(iso) : onPickDay(iso))}
                  accessibilityLabel={label}
                  accessibilityState={{ disabled: disabled, selected: inSel }}
                  noFeedback
                  style={{
                    flex: 1,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: radius.md,
                    backgroundColor: bg,
                    borderWidth: isToday ? 2 : (state === 'blocked' || state === 'booked') && !inSel ? 1.5 : 0,
                    borderColor: isToday ? colors.primary : state === 'booked' ? colors.primary : colors.action,
                    borderStyle: state === 'blocked' && !inSel && !isToday ? 'dashed' : 'solid',
                  }}>
                  <Text variant="label" color={fg} weight={edge || state !== 'free' ? 'bold' : 'medium'} maxScale={1.15} style={state === 'past' ? { textDecorationLine: 'none' } : undefined}>
                    {Number(iso.slice(8))}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ))}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 12 }}>
        <Legend color={colors.primarySoft} label="Guest booking" />
        <Legend color={colors.actionSoft} label="Blocked" dashed />
        <Legend color={colors.primary} label="Selected" />
      </View>
    </View>
  );
}

function Legend({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: color, borderWidth: dashed ? 1.5 : 0, borderStyle: 'dashed', borderColor: colors.action }} />
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}

// Calendar days as `YYYY-MM-DD` strings, no time zones. Ported from the web
// app (DayfunaFrontend/src/lib/stay.ts). The backend returns date columns as
// ISO datetimes at midnight UTC; only the date part is meaningful.

import type { ISODate } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function toISODate(d: Date): ISODate {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Parses `YYYY-MM-DD` (or the date part of an ISO datetime) as a local calendar day. */
export function parseISODate(s: string): Date {
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso: ISODate, n: number): ISODate {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function todayISO(): ISODate {
  return toISODate(new Date());
}

/** Whole nights between two days (check-out is the departure day). */
export function nightsBetween(checkIn: ISODate, checkOut: ISODate): number {
  const a = parseISODate(checkIn);
  const b = parseISODate(checkOut);
  // Round: a DST change makes a day 23 or 25 hours long.
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

/** Day of week, 0 = Sunday. */
export function weekdayIndex(iso: ISODate): number {
  return parseISODate(iso).getDay();
}

/** Days in the month that contains `iso`. */
export function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function monthLabel(year: number, monthIndex: number): string {
  return `${MONTHS_LONG[monthIndex]} ${year}`;
}

/** `12 Dec 2026`, or `Fri, 12 Dec 2026` with the weekday. */
export function formatDay(iso?: string | null, withWeekday = false): string {
  if (!iso) return '';
  const d = parseISODate(iso);
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  return withWeekday ? `${WEEKDAYS[d.getDay()]}, ${base}` : base;
}

/** `12 Dec` */
export function formatDayShort(iso?: string | null): string {
  if (!iso) return '';
  const d = parseISODate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

/** Spoken form for screen readers: `Friday, 12 December 2026`. */
export function spokenDay(iso?: string | null): string {
  if (!iso) return '';
  const d = parseISODate(iso);
  return `${WEEKDAYS_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** `12 to 15 Dec 2026`, `28 Dec to 2 Jan 2027`, or `12 Dec 2026 to 3 Jan 2027`. */
export function formatDateRange(checkIn?: string | null, checkOut?: string | null): string {
  if (!checkIn || !checkOut) return '';
  const a = parseISODate(checkIn);
  const b = parseISODate(checkOut);
  if (a.getFullYear() !== b.getFullYear()) return `${formatDay(checkIn)} - ${formatDay(checkOut)}`;
  if (a.getMonth() !== b.getMonth()) return `${formatDayShort(checkIn)} - ${formatDay(checkOut)}`;
  return `${a.getDate()} - ${b.getDate()} ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
}

/** `14:00` becomes `2:00 PM`. */
export function formatClock(t?: string | null): string {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  if (!Number.isFinite(h)) return '';
  const suffix = h >= 12 ? 'PM' : 'AM';
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, '0')} ${suffix}`;
}

/** `5 Dec 2026, 6:52 PM` from an ISO datetime (device local time). */
export function formatDateTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const h = d.getHours();
  const time = `${((h + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}, ${time}`;
}

/** `just now`, `5 min ago`, `3 h ago`, `yesterday`, or a short date. */
export function timeAgo(iso?: string | null, now: Date = new Date()): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const diff = Math.max(0, now.getTime() - d.getTime());
  const min = Math.floor(diff / 60000);
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const hours = Math.floor(min / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days} days ago`;
  return formatDay(toISODate(d));
}

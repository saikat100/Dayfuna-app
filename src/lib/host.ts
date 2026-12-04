// Host-mode domain logic. Pure and dependency-free so it is unit tested.

import type { AgencyDashboard, Booking, BookingStatus, ISODate, Service, ServiceBlock, UnavailableRange } from '../types';
import { addDays, daysInMonth, nightsBetween, parseISODate, toISODate } from './dates';
import { num } from './format';

const day = (v?: string | null): ISODate => (v ? String(v).slice(0, 10) : '');

// ─── Booking actions ─────────────────────────────────────────────────────────

export type HostActionKey = 'confirm' | 'decline' | 'start' | 'complete' | 'cancel';

export interface HostAction {
  key: HostActionKey;
  /** Status sent to `PATCH /bookings/:id/status` (the API has no REJECTED: declining is CANCELLED + reason). */
  status: Extract<BookingStatus, 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'>;
  label: string;
  /** Needs a reason from the host. */
  asksReason: boolean;
  destructive: boolean;
  primary: boolean;
  confirmTitle: string;
  confirmMessage: string;
}

export interface HostActionContext {
  /** Booking check-in (ISO date or datetime); stays cannot be completed before this day. */
  checkIn?: string | null;
  today?: ISODate;
}

/** True when the API would refuse COMPLETED because the stay has not started yet (422). */
export function completeBlockedUntilCheckIn(ctx?: HostActionContext): boolean {
  const ci = day(ctx?.checkIn);
  return !!ci && !!ctx?.today && ci > ctx.today;
}

/** Sentence explaining why Complete is not offered yet, or null. */
export function completeBlockedNote(status: BookingStatus, ctx: HostActionContext | undefined, fmt: (iso: ISODate) => string): string | null {
  if (status !== 'IN_PROGRESS' || !completeBlockedUntilCheckIn(ctx)) return null;
  return `You can complete this stay from ${fmt(day(ctx?.checkIn))}, the check-in day.`;
}

/** What a host may do next. Mirrors the backend transition rules in `booking.service.ts`. */
export function hostBookingActions(status: BookingStatus, ctx?: HostActionContext): HostAction[] {
  switch (status) {
    case 'PENDING':
      return [
        {
          key: 'confirm',
          status: 'CONFIRMED',
          label: 'Confirm booking',
          asksReason: false,
          destructive: false,
          primary: true,
          confirmTitle: 'Confirm this booking?',
          confirmMessage: 'The dates are held for the guest and they are told you accepted.',
        },
        {
          key: 'decline',
          status: 'CANCELLED',
          label: 'Decline request',
          asksReason: true,
          destructive: true,
          primary: false,
          confirmTitle: 'Decline this request?',
          confirmMessage: 'The guest is told you cannot host these dates. Add a short reason so they can plan again.',
        },
      ];
    case 'CONFIRMED':
      return [
        {
          key: 'start',
          status: 'IN_PROGRESS',
          label: 'Mark as checked in',
          asksReason: false,
          destructive: false,
          primary: true,
          confirmTitle: 'Mark the guest as checked in?',
          confirmMessage: 'Use this once the stay has started.',
        },
        {
          key: 'cancel',
          status: 'CANCELLED',
          label: 'Cancel booking',
          asksReason: true,
          destructive: true,
          primary: false,
          confirmTitle: 'Cancel this booking?',
          confirmMessage: 'The guest is told and the dates open up again. This cannot be undone.',
        },
      ];
    case 'IN_PROGRESS':
      if (completeBlockedUntilCheckIn(ctx)) return [];
      return [
        {
          key: 'complete',
          status: 'COMPLETED',
          label: 'Mark as completed',
          asksReason: false,
          destructive: false,
          primary: true,
          confirmTitle: 'Complete this stay?',
          confirmMessage: 'The booking is closed and the guest can leave a review.',
        },
      ];
    default:
      return [];
  }
}

// ─── Timing ──────────────────────────────────────────────────────────────────

export type BookingSegment = 'pending' | 'upcoming' | 'staying' | 'past';

export const SEGMENT_STATUS: Record<Exclude<BookingSegment, 'past'>, BookingStatus> = {
  pending: 'PENDING',
  upcoming: 'CONFIRMED',
  staying: 'IN_PROGRESS',
};

/** True for statuses that belong in the Past tab. */
export function isPastStatus(status: BookingStatus): boolean {
  return status !== 'PENDING' && status !== 'CONFIRMED' && status !== 'IN_PROGRESS';
}

/** Short hint relative to today: `Arrives today`, `Arrives in 3 days`, `Leaves tomorrow`. */
export function timingHint(b: Pick<Booking, 'status' | 'checkIn' | 'checkOut'>, today: ISODate): string | null {
  const inDay = day(b.checkIn);
  const outDay = day(b.checkOut);
  if (!inDay || !outDay) return null;
  if (b.status === 'PENDING' || b.status === 'CONFIRMED') {
    const d = nightsBetween(today, inDay);
    if (d === 0) return 'Arrives today';
    if (d === 1) return 'Arrives tomorrow';
    if (d > 1 && d <= 14) return `Arrives in ${d} days`;
    if (d < 0 && b.status === 'CONFIRMED' && nightsBetween(today, outDay) > 0) return 'Should be checked in';
    return null;
  }
  if (b.status === 'IN_PROGRESS') {
    const d = nightsBetween(today, outDay);
    if (d <= 0) return 'Check-out due';
    if (d === 1) return 'Leaves tomorrow';
    return `Leaves in ${d} days`;
  }
  return null;
}

// ─── Dashboard stats ─────────────────────────────────────────────────────────

const EARNING_STATUSES: BookingStatus[] = ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];

/** Nights of `[checkIn, checkOut)` that fall inside month `year-monthIndex`. */
export function nightsInMonth(checkIn: ISODate, checkOut: ISODate, year: number, monthIndex: number): number {
  const first = toISODate(new Date(year, monthIndex, 1));
  const next = toISODate(new Date(year, monthIndex + 1, 1));
  const from = checkIn > first ? checkIn : first;
  const to = checkOut < next ? checkOut : next;
  return Math.max(0, nightsBetween(from, to));
}

export interface MonthBar {
  key: string;
  label: string;
  amount: number;
}

export interface HostStats {
  arrivals: Booking[];
  departures: Booking[];
  inHouse: Booking[];
  pending: Booking[];
  /** Booked revenue (confirmed, in progress, completed) for stays that start this month. */
  monthEarnings: number;
  monthBookings: number;
  /** 0-100, booked nights this month over (stay listings x days in month). */
  occupancy: number;
  monthLabelShort: string;
  /** Last six months of booked revenue, oldest first. */
  bars: MonthBar[];
}

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Today's work and this month's numbers from the host's bookings. The API has
 * no aggregates, so this is computed on the device from the bookings it returns.
 */
export function computeHostStats(bookings: Booking[], today: ISODate, stayListings: number): HostStats {
  const t = parseISODate(today);
  const year = t.getFullYear();
  const month = t.getMonth();

  // Confirmed stays due in today, plus any that should already have started but were not marked checked in.
  const arrivals = bookings.filter(b => b.status === 'CONFIRMED' && day(b.checkIn) !== '' && day(b.checkIn) <= today && day(b.checkOut) > today);
  const departures = bookings.filter(b => b.status === 'IN_PROGRESS' && day(b.checkOut) === today);
  const inHouse = bookings.filter(b => b.status === 'IN_PROGRESS');
  const pending = bookings.filter(b => b.status === 'PENDING');

  const earning = bookings.filter(b => EARNING_STATUSES.includes(b.status));
  const monthKey = (iso: ISODate) => iso.slice(0, 7);
  const thisKey = monthKey(today);

  let monthEarnings = 0;
  let monthBookings = 0;
  let nights = 0;
  for (const b of earning) {
    const ci = day(b.checkIn);
    const co = day(b.checkOut);
    if (ci && monthKey(ci) === thisKey) {
      monthEarnings += num(b.totalAmount);
      monthBookings += 1;
    }
    if (ci && co) nights += nightsInMonth(ci, co, year, month);
  }
  const capacity = Math.max(0, stayListings) * daysInMonth(year, month);
  const occupancy = capacity > 0 ? Math.min(100, Math.round((nights / capacity) * 100)) : 0;

  const bars: MonthBar[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(year, month - i, 1);
    const key = toISODate(d).slice(0, 7);
    const amount = earning.reduce((sum, b) => (day(b.checkIn).slice(0, 7) === key ? sum + num(b.totalAmount) : sum), 0);
    bars.push({ key, label: MONTH_SHORT[d.getMonth()], amount });
  }

  return {
    arrivals,
    departures,
    inHouse,
    pending,
    monthEarnings,
    monthBookings,
    occupancy,
    monthLabelShort: MONTH_SHORT[month],
    bars,
  };
}

/**
 * Prefers the server's numbers (`monthlyRevenue`, `currentMonth` from
 * `/agencies/dashboard`) and keeps the on-device ones for anything the server
 * did not send (older backend or a failed field).
 */
export function withServerStats(local: HostStats, server: Pick<AgencyDashboard, 'monthlyRevenue' | 'currentMonth'> | null | undefined): HostStats {
  if (!server) return local;
  const out: HostStats = { ...local };
  const cm = server.currentMonth;
  if (cm && Number.isFinite(Number(cm.revenue))) {
    out.monthEarnings = num(cm.revenue);
    out.monthBookings = Number(cm.bookings) || 0;
    out.occupancy = Math.max(0, Math.min(100, Math.round(Number(cm.occupancyPercent) || 0)));
    const idx = Number(String(cm.month).slice(5, 7)) - 1;
    if (idx >= 0 && idx < 12) out.monthLabelShort = MONTH_SHORT[idx];
  }
  const rows = server.monthlyRevenue;
  if (Array.isArray(rows) && rows.length > 0) {
    out.bars = rows.map(r => {
      const idx = Number(String(r.month).slice(5, 7)) - 1;
      return { key: r.month, label: MONTH_SHORT[idx] ?? r.month, amount: num(r.revenue) };
    });
  }
  return out;
}

// ─── Availability ────────────────────────────────────────────────────────────

export type HostDayState = 'free' | 'booked' | 'blocked' | 'past';

/** Merges guest bookings and host blocks into one list (blocks first so they win ties in `dayState`). */
export function mergeUnavailable(bookings: UnavailableRange[], blocks: ServiceBlock[]): UnavailableRange[] {
  return [
    ...blocks.map(b => ({ startDate: day(b.startDate), endDate: day(b.endDate), type: 'block' as const, reason: b.reason })),
    ...bookings.map(r => ({ ...r, startDate: day(r.startDate), endDate: day(r.endDate) })),
  ];
}

/** State of one calendar night. A booked night wins over a block (it cannot be changed). */
export function dayState(iso: ISODate, ranges: UnavailableRange[], today: ISODate): HostDayState {
  let blocked = false;
  for (const r of ranges) {
    if (iso >= r.startDate && iso <= r.endDate) {
      if (r.type === 'booking') return 'booked';
      blocked = true;
    }
  }
  if (blocked) return 'blocked';
  return iso < today ? 'past' : 'free';
}

/** True if any night in `[start, end]` is already booked. */
export function rangeHitsBooking(start: ISODate, end: ISODate, ranges: UnavailableRange[]): boolean {
  return ranges.some(r => r.type === 'booking' && r.startDate <= end && r.endDate >= start);
}

/** Inclusive range label: `12 Dec` or `12 Dec to 15 Dec`. */
export function blockRangeText(start: ISODate, end: ISODate, fmt: (iso: ISODate) => string): string {
  return start === end ? fmt(start) : `${fmt(start)} to ${fmt(end)}`;
}

/** Number of nights in an inclusive range. */
export function inclusiveDays(start: ISODate, end: ISODate): number {
  return nightsBetween(start, end) + 1;
}

export { addDays };

// ─── Listings ────────────────────────────────────────────────────────────────

/** `2 beds · 1 bath · 4 guests` style summary for a listing card. */
export function listingFacts(s: Pick<Service, 'bedrooms' | 'bathrooms' | 'maxGuests'>): string {
  const parts: string[] = [];
  if (s.bedrooms != null) parts.push(`${s.bedrooms} ${s.bedrooms === 1 ? 'bedroom' : 'bedrooms'}`);
  if (s.bathrooms != null) parts.push(`${s.bathrooms} ${s.bathrooms === 1 ? 'bath' : 'baths'}`);
  if (s.maxGuests != null) parts.push(`${s.maxGuests} ${s.maxGuests === 1 ? 'guest' : 'guests'}`);
  return parts.join(' · ');
}

// ─── Pausing and resuming ────────────────────────────────────────────────────

export type ListingFilter = 'all' | 'active' | 'inactive';

export const PAUSED_BY_DAYFUNA = 'Paused by Dayfuna. Contact support.';

export interface ListingState {
  live: boolean;
  /** Dayfuna paused it: the host cannot resume it (the API answers 403). */
  pausedByDayfuna: boolean;
  canResume: boolean;
  label: 'Live' | 'Paused' | 'Paused by Dayfuna';
}

export function listingState(s: Pick<Service, 'isActive' | 'deactivatedByAdmin'>): ListingState {
  const pausedByDayfuna = !s.isActive && !!s.deactivatedByAdmin;
  return {
    live: !!s.isActive,
    pausedByDayfuna,
    canResume: !s.isActive && !pausedByDayfuna,
    label: s.isActive ? 'Live' : pausedByDayfuna ? 'Paused by Dayfuna' : 'Paused',
  };
}

/** Applies a pause/resume to the visible list, dropping the row when it no longer matches the filter. */
export function applyActive(items: Service[], id: number, isActive: boolean, filter: ListingFilter): Service[] {
  const next = items.map(x => (x.id === id ? { ...x, isActive } : x));
  if (filter === 'all') return next;
  return next.filter(x => (filter === 'active' ? x.isActive : !x.isActive));
}

/** Empty-state copy per filter. */
export function emptyListingsCopy(filter: ListingFilter): { title: string; message: string } {
  if (filter === 'active') return { title: 'Nothing live right now', message: 'Resume a paused listing or add a new one so guests can book it.' };
  if (filter === 'inactive') return { title: 'No paused listings', message: 'Listings you pause show up here, and you can make them live again any time.' };
  return { title: 'No listings yet', message: 'Add your first apartment, house, hotel room or trip. Guests can book it once it is live.' };
}

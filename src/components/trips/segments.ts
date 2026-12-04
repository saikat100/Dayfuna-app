import * as bookingApi from '../../api/booking.api';
import type { Booking, BookingStatus, Paginated } from '../../types';

export type TripSegment = 'upcoming' | 'past' | 'cancelled';

/** The backend filters by one status at a time, so a segment is the union of several queries. */
export const SEGMENT_STATUSES: Record<TripSegment, BookingStatus[]> = {
  upcoming: ['PENDING', 'CONFIRMED', 'IN_PROGRESS'],
  past: ['COMPLETED', 'REFUNDED'],
  cancelled: ['CANCELLED', 'REJECTED'],
};

export const SEGMENT_LABEL: Record<TripSegment, string> = { upcoming: 'Upcoming', past: 'Past', cancelled: 'Cancelled' };

/** Which segment a booking belongs in (for a booking that just changed status). */
export function segmentFor(status: BookingStatus): TripSegment {
  return (Object.keys(SEGMENT_STATUSES) as TripSegment[]).find(s => SEGMENT_STATUSES[s].includes(status)) ?? 'upcoming';
}

function day(b: Booking): string {
  return (b.checkIn ?? b.scheduledDate ?? b.createdAt ?? '').slice(0, 10);
}

/** Upcoming: soonest first. Past and cancelled: most recent first. */
export function sortTrips(items: Booking[], segment: TripSegment): Booking[] {
  const dir = segment === 'upcoming' ? 1 : -1;
  return [...items].sort((a, b) => {
    const d = day(a).localeCompare(day(b)) * dir;
    return d !== 0 ? d : (a.id - b.id) * dir;
  });
}

/** Combines the same page of several status queries into one page. */
export function mergePages(pages: Array<Paginated<Booking>>): Paginated<Booking> {
  const seen = new Set<number>();
  const data: Booking[] = [];
  for (const p of pages) {
    for (const b of p.data) {
      if (!seen.has(b.id)) {
        seen.add(b.id);
        data.push(b);
      }
    }
  }
  const page = Math.max(1, ...pages.map(p => p.meta.page || 1));
  return {
    data,
    meta: {
      total: pages.reduce((n, p) => n + (p.meta.total ?? 0), 0),
      page,
      limit: Math.max(...pages.map(p => p.meta.limit || 0), 0),
      totalPages: Math.max(1, ...pages.map(p => p.meta.totalPages || 1)),
    },
  };
}

export async function fetchSegmentPage(segment: TripSegment, page: number, limit = 15): Promise<Paginated<Booking>> {
  const pages = await Promise.all(SEGMENT_STATUSES[segment].map(status => bookingApi.getBookings({ page, limit, status })));
  return mergePages(pages);
}

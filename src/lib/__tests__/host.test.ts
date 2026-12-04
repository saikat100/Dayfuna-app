import {
  blockRangeText,
  computeHostStats,
  dayState,
  hostBookingActions,
  inclusiveDays,
  isPastStatus,
  listingFacts,
  mergeUnavailable,
  nightsInMonth,
  rangeHitsBooking,
  timingHint,
} from '../host';
import type { Booking } from '../../types';

const b = (o: Partial<Booking>): Booking =>
  ({ id: 1, status: 'CONFIRMED', totalAmount: '1000', checkIn: '2026-12-05T00:00:00.000Z', checkOut: '2026-12-07T00:00:00.000Z', ...o }) as Booking;

describe('hostBookingActions', () => {
  it('lets a host confirm or decline a pending request', () => {
    const a = hostBookingActions('PENDING');
    expect(a.map(x => x.key)).toEqual(['confirm', 'decline']);
    expect(a[1]).toMatchObject({ status: 'CANCELLED', asksReason: true, destructive: true });
  });
  it('never sends REJECTED (the API rejects it)', () => {
    (['PENDING', 'CONFIRMED', 'IN_PROGRESS'] as const).forEach(s =>
      hostBookingActions(s).forEach(x => expect(x.status).not.toBe('REJECTED')),
    );
  });
  it('moves confirmed to in progress and in progress to completed', () => {
    expect(hostBookingActions('CONFIRMED')[0].status).toBe('IN_PROGRESS');
    expect(hostBookingActions('IN_PROGRESS').map(x => x.status)).toEqual(['COMPLETED']);
  });
  it('offers nothing on closed bookings', () => {
    (['COMPLETED', 'CANCELLED', 'REFUNDED', 'REJECTED'] as const).forEach(s => expect(hostBookingActions(s)).toEqual([]));
  });
});

describe('timing', () => {
  it('describes arrivals and departures', () => {
    expect(timingHint(b({}), '2026-12-05')).toBe('Arrives today');
    expect(timingHint(b({}), '2026-12-04')).toBe('Arrives tomorrow');
    expect(timingHint(b({}), '2026-12-01')).toBe('Arrives in 4 days');
    expect(timingHint(b({ status: 'IN_PROGRESS' }), '2026-12-06')).toBe('Leaves tomorrow');
    expect(timingHint(b({ status: 'IN_PROGRESS' }), '2026-12-07')).toBe('Check-out due');
    expect(timingHint(b({ status: 'COMPLETED' }), '2026-12-07')).toBeNull();
  });
  it('flags a confirmed stay that should have started', () => {
    expect(timingHint(b({}), '2026-12-06')).toBe('Should be checked in');
  });
  it('knows past statuses', () => {
    expect(isPastStatus('COMPLETED')).toBe(true);
    expect(isPastStatus('PENDING')).toBe(false);
  });
});

describe('computeHostStats', () => {
  const list = [
    b({ id: 1, status: 'CONFIRMED', checkIn: '2026-12-05T00:00:00.000Z', checkOut: '2026-12-08T00:00:00.000Z', totalAmount: '3000' }),
    b({ id: 2, status: 'IN_PROGRESS', checkIn: '2026-12-03T00:00:00.000Z', checkOut: '2026-12-05T00:00:00.000Z', totalAmount: '2000' }),
    b({ id: 3, status: 'PENDING', totalAmount: '999' }),
    b({ id: 4, status: 'COMPLETED', checkIn: '2026-11-28T00:00:00.000Z', checkOut: '2026-12-02T00:00:00.000Z', totalAmount: '4000' }),
    b({ id: 5, status: 'CANCELLED', totalAmount: '7777' }),
  ];
  const s = computeHostStats(list, '2026-12-05', 2);
  it('splits today into arrivals, departures and pending', () => {
    expect(s.arrivals.map(x => x.id)).toEqual([1]);
    expect(s.departures.map(x => x.id)).toEqual([2]);
    expect(s.pending.map(x => x.id)).toEqual([3]);
  });
  it('sums booked revenue for stays that start this month, skipping cancelled and pending', () => {
    expect(s.monthEarnings).toBe(5000);
    expect(s.monthBookings).toBe(2);
  });
  it('computes occupancy from nights inside the month', () => {
    // nights in Dec: 1 (3 nights) + 2 + 2 + 1... = 3 + 2 + 1(Dec1) -> (3+2+1)=... computed below
    const nights = 3 + 2 + 1;
    expect(s.occupancy).toBe(Math.round((nights / (2 * 31)) * 100));
  });
  it('returns six month bars ending this month', () => {
    expect(s.bars).toHaveLength(6);
    expect(s.bars[5]).toMatchObject({ label: 'Dec', amount: 5000 });
    expect(s.bars[4]).toMatchObject({ label: 'Nov', amount: 4000 });
  });
  it('has zero occupancy without stay listings', () => {
    expect(computeHostStats(list, '2026-12-05', 0).occupancy).toBe(0);
  });
  it('counts nights across month edges', () => {
    expect(nightsInMonth('2026-11-29', '2026-12-02', 2026, 11)).toBe(1);
    expect(nightsInMonth('2026-11-29', '2026-12-02', 2026, 10)).toBe(2);
  });
});

describe('availability', () => {
  const ranges = mergeUnavailable(
    [{ startDate: '2026-12-10', endDate: '2026-12-12', type: 'booking' }],
    [{ id: 1, serviceId: 1, startDate: '2026-12-11T00:00:00.000Z', endDate: '2026-12-14', reason: 'Repairs' }],
  );
  it('lets a booking win over a block and marks past days', () => {
    expect(dayState('2026-12-11', ranges, '2026-12-05')).toBe('booked');
    expect(dayState('2026-12-13', ranges, '2026-12-05')).toBe('blocked');
    expect(dayState('2026-12-20', ranges, '2026-12-05')).toBe('free');
    expect(dayState('2026-12-01', ranges, '2026-12-05')).toBe('past');
  });
  it('detects overlap with a booking', () => {
    expect(rangeHitsBooking('2026-12-12', '2026-12-15', ranges)).toBe(true);
    expect(rangeHitsBooking('2026-12-13', '2026-12-15', ranges)).toBe(false);
  });
  it('formats ranges', () => {
    const f = (s: string) => s.slice(8);
    expect(blockRangeText('2026-12-10', '2026-12-10', f)).toBe('10');
    expect(blockRangeText('2026-12-10', '2026-12-12', f)).toBe('10 to 12');
    expect(inclusiveDays('2026-12-10', '2026-12-12')).toBe(3);
  });
});

describe('listingFacts', () => {
  it('summarises capacity', () => {
    expect(listingFacts({ bedrooms: 2, bathrooms: 1, maxGuests: 4 })).toBe('2 bedrooms · 1 bath · 4 guests');
    expect(listingFacts({ bedrooms: null, bathrooms: null, maxGuests: null })).toBe('');
  });
});

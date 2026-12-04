import type { Booking, Paginated } from '../../../types';
import { validateDocument, formatBytes, documentTypeLabel, MAX_DOCUMENT_BYTES } from '../documentRules';
import { bookingPriceRows } from '../priceRows';
import { mergePages, segmentFor, sortTrips } from '../segments';
import { timelineSteps } from '../timeline';

const b = (id: number, over: Partial<Booking> = {}): Booking =>
  ({ id, status: 'CONFIRMED', createdAt: '2026-01-01T00:00:00.000Z', checkIn: '2027-01-10T00:00:00.000Z', ...over }) as Booking;
const page = (data: Booking[], over = {}): Paginated<Booking> => ({ data, meta: { total: data.length, page: 1, limit: 15, totalPages: 1, ...over } });

describe('segments', () => {
  it('maps statuses to a segment', () => {
    expect(segmentFor('PENDING')).toBe('upcoming');
    expect(segmentFor('IN_PROGRESS')).toBe('upcoming');
    expect(segmentFor('COMPLETED')).toBe('past');
    expect(segmentFor('REJECTED')).toBe('cancelled');
  });

  it('merges pages without duplicates and keeps the largest page count', () => {
    const m = mergePages([page([b(1), b(2)], { totalPages: 3, total: 40 }), page([b(2), b(3)], { total: 2 })]);
    expect(m.data.map(x => x.id)).toEqual([1, 2, 3]);
    expect(m.meta.totalPages).toBe(3);
    expect(m.meta.total).toBe(42);
  });

  it('sorts upcoming soonest first and past latest first', () => {
    const items = [b(1, { checkIn: '2027-03-01T00:00:00.000Z' }), b(2, { checkIn: '2027-01-01T00:00:00.000Z' })];
    expect(sortTrips(items, 'upcoming').map(x => x.id)).toEqual([2, 1]);
    expect(sortTrips(items, 'past').map(x => x.id)).toEqual([1, 2]);
  });
});

describe('timelineSteps', () => {
  it('marks progress for a confirmed booking', () => {
    expect(timelineSteps(b(1)).map(s => s.state)).toEqual(['done', 'current', 'upcoming', 'upcoming']);
  });
  it('shows a completed booking as all done', () => {
    expect(timelineSteps(b(1, { status: 'COMPLETED' })).every(s => s.state === 'done')).toBe(true);
  });
  it('ends a cancelled booking in a failed step with the reason', () => {
    const steps = timelineSteps(b(1, { status: 'CANCELLED', cancellationReason: 'changed plans', cancelledAt: '2026-02-01T00:00:00.000Z' }));
    expect(steps.map(s => s.state)).toEqual(['done', 'failed']);
    expect(steps[1]).toMatchObject({ label: 'Cancelled', note: 'changed plans' });
  });
});

describe('documentRules', () => {
  it('accepts supported types under 10 MB', () => {
    expect(validateDocument({ type: 'application/pdf', size: 1000 })).toBeNull();
    expect(validateDocument({ type: 'image/jpeg', size: MAX_DOCUMENT_BYTES })).toBeNull();
  });
  it('rejects unsupported types, oversize and empty files', () => {
    expect(validateDocument({ type: 'video/mp4', size: 10 })).toMatch(/not supported/);
    expect(validateDocument({ type: 'application/pdf', size: MAX_DOCUMENT_BYTES + 1 })).toMatch(/10 MB/);
    expect(validateDocument({ type: 'application/pdf', size: 0 })).toMatch(/empty/);
    expect(validateDocument({ type: null })).toMatch(/not supported/);
  });
  it('formats sizes and type labels', () => {
    expect(formatBytes(842 * 1024)).toBe('842 KB');
    expect(formatBytes(2.4 * 1024 * 1024)).toBe('2.4 MB');
    expect(documentTypeLabel('application/pdf')).toBe('PDF');
    expect(documentTypeLabel('image/webp')).toBe('WEBP');
  });
});

describe('bookingPriceRows', () => {
  it('lists nights, cleaning and total', () => {
    const rows = bookingPriceRows({ nights: 2, nightlyRate: '4750', cleaningFee: '750', totalAmount: '10250', currency: 'BDT', guests: 2 });
    expect(rows.map(r => r.key)).toEqual(['nights', 'cleaning', 'total']);
    expect(rows[0].label).toBe('৳4,750 x 2 nights');
    expect(rows[2]).toMatchObject({ amount: '৳10,250', strong: true });
  });
  it('shows just the total for a booking without stay fields', () => {
    expect(bookingPriceRows({ totalAmount: '5000', currency: 'BDT' }).map(r => r.key)).toEqual(['total']);
  });
});

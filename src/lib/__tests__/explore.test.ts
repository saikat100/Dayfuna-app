import { ApiError } from '../../api/errors';
import {
  applySort,
  bookingErrorMessage,
  bookingKind,
  clearFilters,
  countActiveFilters,
  dayStatus,
  filterChips,
  filtersToQuery,
  isNightTaken,
  monthGrid,
  normalizeFilters,
  normalizeRanges,
  packageTotal,
  rangeHasTakenNight,
  removeFilter,
  resolveBannerLink,
  selectDate,
  sortKeyFromFilters,
  type RangeRules,
} from '../explore';

const rules: RangeRules = {
  today: '2026-12-05',
  unavailable: [{ startDate: '2026-12-10', endDate: '2026-12-12', type: 'booking' }],
  minNights: 2,
  maxNights: 5,
};

describe('filters', () => {
  it('coerces deep-link strings', () => {
    expect(normalizeFilters({ categoryId: '2', minGuests: '4', city: ' Dhaka ', amenities: 'wifi,ac', sortBy: 'price', sortOrder: 'asc' })).toEqual({
      categoryId: 2,
      minGuests: 4,
      city: 'Dhaka',
      amenities: ['wifi', 'ac'],
      sortBy: 'price',
      sortOrder: 'asc',
    });
  });

  it('drops junk and half date ranges', () => {
    expect(normalizeFilters({ categoryId: 'x', propertyType: 'CASTLE', checkIn: '2026-12-10' })).toEqual({});
    expect(normalizeFilters({ checkIn: '2026-12-12', checkOut: '2026-12-10' })).toEqual({});
  });

  it('builds the API query', () => {
    expect(filtersToQuery({ search: ' sea ', amenities: ['wifi', 'ac'], sortBy: 'rating' }, 2, 12)).toMatchObject({
      page: 2,
      limit: 12,
      search: 'sea',
      amenities: 'wifi,ac',
      sortBy: 'rating',
      sortOrder: 'desc',
    });
  });

  it('maps sort keys both ways', () => {
    expect(sortKeyFromFilters({})).toBe('recommended');
    expect(sortKeyFromFilters(applySort({}, 'priceAsc'))).toBe('priceAsc');
    expect(applySort({ sortBy: 'price', sortOrder: 'asc', city: 'Dhaka' }, 'recommended')).toEqual({ city: 'Dhaka' });
  });

  it('lists, counts and removes chips', () => {
    const f = { city: 'Sylhet', minGuests: 3, minPrice: 2000, maxPrice: 8000, amenities: ['wifi'], search: 'x' };
    const chips = filterChips(f);
    expect(chips.map(c => c.key)).toEqual(['city', 'guests', 'price', 'amenity:wifi']);
    expect(chips.find(c => c.key === 'price')?.label).toBe('৳2,000 - ৳8,000');
    expect(countActiveFilters(f)).toBe(4);
    expect(removeFilter(f, 'price')).not.toHaveProperty('minPrice');
    expect(removeFilter(f, 'amenity:wifi')).not.toHaveProperty('amenities');
    expect(clearFilters({ ...f, sortBy: 'price', sortOrder: 'asc' })).toEqual({ search: 'x', sortBy: 'price', sortOrder: 'asc' });
  });
});

describe('banner links', () => {
  it('maps web paths to screens', () => {
    expect(resolveBannerLink('/services')).toEqual({ name: 'Search' });
    expect(resolveBannerLink('/services?categoryId=3')).toEqual({ name: 'Search', params: { categoryId: 3 } });
    expect(resolveBannerLink('/services/some-slug')).toEqual({ name: 'ServiceDetail', params: { slug: 'some-slug' } });
    expect(resolveBannerLink('/blog')).toEqual({ name: 'BlogList' });
    expect(resolveBannerLink('https://dayfuna.com/register')).toEqual({ name: 'Register', params: { role: 'AGENCY' } });
    expect(resolveBannerLink('/careers')).toBeNull();
    expect(resolveBannerLink(null)).toBeNull();
  });
});

describe('availability', () => {
  it('detects taken nights', () => {
    expect(isNightTaken('2026-12-11', rules.unavailable)).toBe(true);
    expect(isNightTaken('2026-12-13', rules.unavailable)).toBe(false);
    expect(rangeHasTakenNight('2026-12-08', '2026-12-10', rules.unavailable)).toBe(false);
    expect(rangeHasTakenNight('2026-12-08', '2026-12-11', rules.unavailable)).toBe(true);
  });

  it('normalises datetimes from the API', () => {
    expect(normalizeRanges([{ startDate: '2026-12-10T00:00:00.000Z', endDate: '2026-12-12T00:00:00.000Z', type: 'block' }])[0]).toMatchObject({
      startDate: '2026-12-10',
      endDate: '2026-12-12',
    });
  });

  it('picks check-in then check-out', () => {
    const first = selectDate({ checkIn: null, checkOut: null }, '2026-12-07', rules);
    expect(first).toEqual({ checkIn: '2026-12-07', checkOut: null });
    expect(selectDate(first, '2026-12-09', rules)).toEqual({ checkIn: '2026-12-07', checkOut: '2026-12-09' });
  });

  it('allows a taken night as check-out day when the stay before it is free', () => {
    const state = { checkIn: '2026-12-08', checkOut: null };
    expect(dayStatus('2026-12-10', state, rules)).toBe('available');
    expect(selectDate(state, '2026-12-10', rules).checkOut).toBe('2026-12-10');
  });

  it('refuses ranges across taken nights, past days and rule breaks', () => {
    const state = { checkIn: '2026-12-08', checkOut: null };
    expect(selectDate(state, '2026-12-13', rules).message).toMatch(/already taken/);
    expect(selectDate(state, '2026-12-09', rules).message).toMatch(/at least 2 nights/);
    expect(selectDate({ checkIn: '2026-12-13', checkOut: null }, '2026-12-19', rules).message).toMatch(/at most 5 nights/);
    expect(selectDate({ checkIn: null, checkOut: null }, '2026-12-01', rules).message).toMatch(/passed/);
    expect(selectDate({ checkIn: null, checkOut: null }, '2026-12-11', rules).message).toMatch(/taken/);
  });

  it('restarts from an earlier day and after a finished range', () => {
    expect(selectDate({ checkIn: '2026-12-08', checkOut: null }, '2026-12-06', rules)).toEqual({ checkIn: '2026-12-06', checkOut: null });
    expect(selectDate({ checkIn: '2026-12-06', checkOut: '2026-12-08' }, '2026-12-14', rules)).toEqual({ checkIn: '2026-12-14', checkOut: null });
  });

  it('statuses days for rendering', () => {
    const state = { checkIn: '2026-12-13', checkOut: '2026-12-15' };
    expect(dayStatus('2026-12-04', state, rules)).toBe('past');
    expect(dayStatus('2026-12-11', state, rules)).toBe('taken');
    expect(dayStatus('2026-12-13', state, rules)).toBe('start');
    expect(dayStatus('2026-12-14', state, rules)).toBe('inRange');
    expect(dayStatus('2026-12-15', state, rules)).toBe('end');
    expect(dayStatus('2026-12-20', state, rules)).toBe('available');
    expect(dayStatus('2026-12-14', { checkIn: '2026-12-13', checkOut: null }, rules)).toBe('blockedCheckout');
  });

  it('lays out a month with Sunday first', () => {
    const weeks = monthGrid(2026, 11); // December 2026 starts on a Tuesday
    expect(weeks[0].slice(0, 3)).toEqual([null, null, '2026-12-01']);
    expect(weeks.every(w => w.length === 7)).toBe(true);
    expect(weeks.flat().filter(Boolean)).toHaveLength(31);
  });
});

describe('booking', () => {
  it('knows the booking kind and package totals', () => {
    expect(bookingKind({ propertyType: 'HOUSE' })).toBe('stay');
    expect(bookingKind({ propertyType: 'TRAVEL_PACKAGE' })).toBe('package');
    expect(bookingKind({ propertyType: null })).toBe('legacy');
    expect(packageTotal({ price: '10400', priceType: 'PER_PERSON' }, 3)).toBe(31200);
    expect(packageTotal({ price: '50000', priceType: 'FIXED' }, 3)).toBeNull();
  });

  it('writes friendly booking errors', () => {
    expect(bookingErrorMessage(new ApiError('x', { status: 409 }))).toMatch(/taken some of these nights/);
    expect(bookingErrorMessage(new ApiError('x', { status: 0, kind: 'network' }))).toMatch(/No connection/);
    expect(bookingErrorMessage(new ApiError('bad', { status: 422, fieldErrors: [{ field: 'guests', message: 'guests exceed capacity' }] }))).toBe(
      'Guests exceed capacity',
    );
    expect(bookingErrorMessage(new ApiError('Server exploded', { status: 500 }))).toBe('Server exploded');
    expect(bookingErrorMessage('weird')).toMatch(/could not send/);
  });
});

import {
  capacityLine,
  isStay,
  isTravelPackage,
  locationLine,
  mapsUrl,
  priceBreakdown,
  priceUnitLabel,
  propertyTypeForCategory,
  quoteStay,
  refundNote,
  validateStayRequest,
} from '../stay';

describe('stay helpers', () => {
  it('detects stays and packages', () => {
    expect(isStay({ propertyType: 'APARTMENT' })).toBe(true);
    expect(isStay({ propertyType: 'HOTEL_ROOM' })).toBe(true);
    expect(isStay({ propertyType: 'TRAVEL_PACKAGE' })).toBe(false);
    expect(isStay({ propertyType: null })).toBe(false);
    expect(isStay(undefined)).toBe(false);
    expect(isTravelPackage({ propertyType: 'TRAVEL_PACKAGE' })).toBe(true);
  });

  it('maps category names to property types', () => {
    expect(propertyTypeForCategory('Apartment Rental')).toBe('APARTMENT');
    expect(propertyTypeForCategory('House Rental')).toBe('HOUSE');
    expect(propertyTypeForCategory('Hotel Booking')).toBe('HOTEL_ROOM');
    expect(propertyTypeForCategory('Travel Packages')).toBe('TRAVEL_PACKAGE');
    expect(propertyTypeForCategory('Other')).toBeNull();
  });

  it('labels price units', () => {
    expect(priceUnitLabel('PER_NIGHT')).toBe('per night');
    expect(priceUnitLabel('PER_PERSON')).toBe('per person');
    expect(priceUnitLabel('FIXED')).toBe('fixed price');
    expect(priceUnitLabel(null)).toBe('fixed price');
  });

  it('quotes a stay as nights x price + cleaning fee (decimal strings from the API)', () => {
    const q = quoteStay({ price: '4750', cleaningFee: '750' }, 2);
    expect(q).toEqual({ nights: 2, nightly: 4750, cleaning: 750, subtotal: 9500, total: 10250 });
    expect(quoteStay({ price: 5000, cleaningFee: null }, 3).total).toBe(15000);
    expect(quoteStay({ price: 5000 }, -2).total).toBe(0);
  });

  it('builds a price breakdown, skipping a zero cleaning fee', () => {
    const lines = priceBreakdown(quoteStay({ price: '4750', cleaningFee: '750' }, 2));
    expect(lines.map(l => l.key)).toEqual(['nights', 'cleaning', 'total']);
    expect(lines[0]).toMatchObject({ label: '৳4,750 x 2 nights', amount: '৳9,500' });
    expect(lines[2]).toMatchObject({ amount: '৳10,250', strong: true });
    expect(priceBreakdown(quoteStay({ price: 3000 }, 1)).map(l => l.key)).toEqual(['nights', 'total']);
  });

  describe('validateStayRequest', () => {
    const service = { maxGuests: 4, minNights: 2, maxNights: 7 };
    const base = { service, today: '2026-12-05', guests: 2 };

    it('accepts a valid request', () => {
      expect(validateStayRequest({ ...base, checkIn: '2026-12-10', checkOut: '2026-12-13' })).toBeNull();
    });
    it('requires dates', () => {
      expect(validateStayRequest({ ...base, checkIn: null, checkOut: null })).toMatch(/Choose check-in/);
    });
    it('rejects the past and inverted ranges', () => {
      expect(validateStayRequest({ ...base, checkIn: '2026-12-01', checkOut: '2026-12-04' })).toMatch(/past/);
      expect(validateStayRequest({ ...base, checkIn: '2026-12-10', checkOut: '2026-12-10' })).toMatch(/after check-in/);
    });
    it('enforces night limits', () => {
      expect(validateStayRequest({ ...base, checkIn: '2026-12-10', checkOut: '2026-12-11' })).toBe('This stay needs at least 2 nights.');
      expect(validateStayRequest({ ...base, checkIn: '2026-12-10', checkOut: '2026-12-20' })).toBe('This stay allows at most 7 nights.');
    });
    it('enforces guest limits', () => {
      expect(validateStayRequest({ ...base, guests: 5, checkIn: '2026-12-10', checkOut: '2026-12-13' })).toBe('This place sleeps up to 4 guests.');
      expect(validateStayRequest({ ...base, guests: 0, checkIn: '2026-12-10', checkOut: '2026-12-13' })).toMatch(/at least one guest/);
    });
    it('allows checking in today', () => {
      expect(validateStayRequest({ ...base, checkIn: '2026-12-05', checkOut: '2026-12-07' })).toBeNull();
    });
  });

  it('builds location, capacity and map links', () => {
    expect(locationLine({ area: 'Mohammadpur', city: 'Dhaka', country: 'Bangladesh' })).toBe('Mohammadpur, Dhaka');
    expect(locationLine({ area: null, city: 'Dhaka', country: 'Bangladesh' }, true)).toBe('Dhaka, Bangladesh');
    expect(capacityLine({ maxGuests: 1, bedrooms: 2, beds: 1, bathrooms: 1 })).toBe('up to 1 guest · 2 bedrooms · 1 bed · 1 bathroom');
    expect(mapsUrl({ latitude: 22.3, longitude: 91.8, address: null, city: null })).toContain('query=22.3,91.8');
    expect(mapsUrl({ latitude: null, longitude: null, address: 'House 1', city: 'Dhaka' })).toContain('House%201%2C%20Dhaka');
    expect(mapsUrl({ latitude: null, longitude: null, address: null, city: null })).toBeNull();
  });
});

describe('refundNote', () => {
  it('uses the listing policy wording and the no-online-payment note', () => {
    expect(refundNote('FLEXIBLE')).toMatchObject({ title: 'Flexible cancellation' });
    expect(refundNote('FLEXIBLE').body).toContain('a day or more before check-in');
    expect(refundNote('MODERATE').body).toContain('about five days');
    expect(refundNote('STRICT').body).toContain('Refunds are limited');
    expect(refundNote('STRICT').body).toContain('settled directly with the host');
  });
  it('defaults to moderate when the booking has no policy', () => {
    expect(refundNote(null).title).toBe('Moderate cancellation');
    expect(refundNote(undefined).title).toBe('Moderate cancellation');
  });
});

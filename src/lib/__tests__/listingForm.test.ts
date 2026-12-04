import { EMPTY_LISTING, fieldErrors, formToInput, isDirty, listingSchema, resolvePropertyType, serviceToForm, type ListingFormValues } from '../listingForm';
import type { Service, ServiceCategory } from '../../types';

const valid: ListingFormValues = {
  ...EMPTY_LISTING,
  title: 'Cosy flat in Gulshan',
  categoryId: 1,
  description: 'A bright two bedroom flat close to everything.',
  price: '4500',
  maxGuests: '4',
  bedrooms: '2',
  cleaningFee: '500',
  photos: ['https://x/a.jpg', 'https://x/b.jpg'],
};

describe('listing schema (mirrors the backend validator)', () => {
  it('accepts a valid listing', () => {
    expect(listingSchema.safeParse(valid).success).toBe(true);
  });
  it('reports the backend messages', () => {
    const e = fieldErrors({ ...valid, title: 'ab', description: 'short', price: '0', categoryId: null });
    expect(e.title).toBe('Title must be at least 3 characters');
    expect(e.description).toBe('Description must be at least 10 characters');
    expect(e.price).toBe('Enter a price above 0');
    expect(e.categoryId).toBeDefined();
  });
  it('validates times and numbers', () => {
    const e = fieldErrors({ ...valid, checkInTime: '25:00', maxGuests: '0', bedrooms: '1.5', minNights: '400' });
    expect(e.checkInTime).toMatch(/24-hour/);
    expect(e.maxGuests).toMatch(/between 1 and 100/);
    expect(e.bedrooms).toMatch(/whole numbers/);
    expect(e.minNights).toMatch(/between 1 and 365/);
  });
  it('requires max nights >= min nights', () => {
    expect(fieldErrors({ ...valid, minNights: '5', maxNights: '2' }).maxNights).toMatch(/at least the minimum/);
  });
});

describe('formToInput', () => {
  it('sends stay fields for a stay', () => {
    const i = formToInput(valid, 'APARTMENT');
    expect(i).toMatchObject({ propertyType: 'APARTMENT', priceType: 'PER_NIGHT', price: 4500, bedrooms: 2, cleaningFee: 500, minNights: 1, maxNights: null, thumbnail: 'https://x/a.jpg' });
  });
  it('sends the first photo as thumbnail and every photo as gallery', () => {
    expect(formToInput(valid, 'APARTMENT')).toMatchObject({ thumbnail: 'https://x/a.jpg', gallery: ['https://x/a.jpg', 'https://x/b.jpg'] });
  });
  it('clears photos on edit only when none are left', () => {
    const none = { ...valid, photos: [] };
    expect(formToInput(none, 'APARTMENT', true)).toMatchObject({ thumbnail: null, gallery: [] });
    expect(formToInput(none, 'APARTMENT')).not.toHaveProperty('gallery');
  });
  it('allows up to 30 photos (the API limit) and no more', () => {
    const many = (n: number) => ({ ...valid, photos: Array.from({ length: n }, (_, i) => `https://x/${i}.jpg`) });
    expect(fieldErrors(many(30)).photos).toBeUndefined();
    expect(fieldErrors(many(31)).photos).toMatch(/30/);
  });
  it('omits stay-only fields for a travel package and keeps per person pricing', () => {
    const i = formToInput({ ...valid, priceType: 'FIXED' }, 'TRAVEL_PACKAGE');
    expect(i.priceType).toBe('FIXED');
    expect(i).not.toHaveProperty('bedrooms');
    expect(i).not.toHaveProperty('amenities');
    expect(formToInput({ ...valid, priceType: 'PER_NIGHT' }, 'TRAVEL_PACKAGE').priceType).toBe('PER_PERSON');
  });
});

describe('serviceToForm and dirty check', () => {
  const svc = {
    id: 9, title: 'T', categoryId: 2, description: 'd'.repeat(12), price: '4750', priceType: 'PER_NIGHT', cleaningFee: '750', maxGuests: 3,
    thumbnail: 'a', gallery: ['a', 'b'], amenities: ['wifi'], minNights: 2, maxNights: null, cancellationPolicy: 'STRICT',
  } as unknown as Service;
  it('round trips', () => {
    const f = serviceToForm(svc);
    expect(f).toMatchObject({ price: '4750', cleaningFee: '750', maxGuests: '3', minNights: '2', maxNights: '', cancellationPolicy: 'STRICT', photos: ['a', 'b'] });
    expect(isDirty(f, serviceToForm(svc))).toBe(false);
    expect(isDirty(f, { ...f, title: 'x' })).toBe(true);
  });
  it('derives property type from the category name', () => {
    const cats = [{ id: 2, name: 'Hotel Booking' }, { id: 3, name: 'Other' }] as ServiceCategory[];
    expect(resolvePropertyType(2, cats)).toBe('HOTEL_ROOM');
    expect(resolvePropertyType(3, cats, 'HOUSE')).toBe('HOUSE');
    expect(resolvePropertyType(null, cats)).toBeNull();
  });
});

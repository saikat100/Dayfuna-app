import { AMENITIES, amenityDef, amenityLabel } from '../amenities';

describe('amenities', () => {
  it('has unique keys', () => {
    expect(new Set(AMENITIES.map(a => a.key)).size).toBe(AMENITIES.length);
  });
  it('resolves known keys', () => {
    expect(amenityLabel('wifi')).toBe('Wi-Fi');
    expect(amenityLabel('ac')).toBe('Air conditioning');
    expect(amenityDef('pool').Icon).toBeDefined();
  });
  it('renders unknown keys readably', () => {
    expect(amenityLabel('smart_lock')).toBe('Smart lock');
    expect(amenityDef('smart_lock').key).toBe('smart_lock');
  });
});

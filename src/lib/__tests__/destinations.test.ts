import { DESTINATION_CITIES, cityChips, cityOptions } from '../destinations';

describe('cityOptions', () => {
  it('sorts the API cities by listing count and keeps the cover', () => {
    const out = cityOptions([
      { city: 'Sylhet', count: 22, cover: 'a' },
      { city: 'Dhaka', count: 71, cover: 'b' },
      { city: 'Empty', count: 0, cover: null },
    ]);
    expect(out).toEqual([
      { city: 'Dhaka', count: 71, cover: 'b' },
      { city: 'Sylhet', count: 22, cover: 'a' },
    ]);
  });
  it('uses the built-in names (no counts) only when there is no API data', () => {
    const out = cityOptions(null);
    expect(out.map(o => o.city)).toEqual([...DESTINATION_CITIES]);
    expect(out.every(o => o.count === null && o.cover === null)).toBe(true);
    expect(cityOptions([]).length).toBe(DESTINATION_CITIES.length);
  });
});

describe('cityChips', () => {
  const opts = cityOptions(Array.from({ length: 15 }, (_, i) => ({ city: `C${i}`, count: 100 - i, cover: null })));
  it('shows the top 12 and keeps a selected city that is further down', () => {
    expect(cityChips(opts, undefined)).toHaveLength(12);
    expect(cityChips(opts, 'C14')).toHaveLength(13);
    expect(cityChips(opts, 'C0')).toHaveLength(12);
  });
});

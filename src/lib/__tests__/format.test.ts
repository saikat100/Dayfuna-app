import { badgeCount, firstName, formatCurrency, groupDigits, num, plural, spokenCurrency } from '../format';

describe('format', () => {
  it('coerces backend decimals', () => {
    expect(num('4750')).toBe(4750);
    expect(num('abc')).toBe(0);
    expect(num(undefined)).toBe(0);
    expect(num(12.5)).toBe(12.5);
  });

  it('groups digits like the web app', () => {
    expect(groupDigits(12500)).toBe('12,500');
    expect(groupDigits(1234567)).toBe('1,234,567');
    expect(groupDigits(1234.5)).toBe('1,234.50');
    expect(groupDigits(-980)).toBe('-980');
    expect(groupDigits(0)).toBe('0');
  });

  it('formats BDT with the taka sign', () => {
    expect(formatCurrency('4750')).toBe('৳4,750');
    expect(formatCurrency(150700, 'BDT')).toBe('৳150,700');
    expect(formatCurrency(null)).toBe('৳0');
    expect(formatCurrency(1250, 'USD')).toBe('$1,250');
    expect(formatCurrency(90, 'chf')).toBe('CHF 90');
  });

  it('speaks amounts', () => {
    expect(spokenCurrency('12500')).toBe('12,500 Bangladeshi taka');
  });

  it('pluralises and names', () => {
    expect(plural(1, 'night')).toBe('1 night');
    expect(plural(3, 'night')).toBe('3 nights');
    expect(plural(2, 'bus', 'buses')).toBe('2 buses');
    expect(firstName('Tariq Biswas')).toBe('Tariq');
    expect(firstName(null)).toBe('');
  });

  it('caps badge counts', () => {
    expect(badgeCount(0)).toBe('');
    expect(badgeCount(7)).toBe('7');
    expect(badgeCount(150)).toBe('99+');
    expect(badgeCount(undefined)).toBe('');
  });
});

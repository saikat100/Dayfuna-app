import {
  addDays,
  daysInMonth,
  formatClock,
  formatDateRange,
  formatDay,
  formatDayShort,
  nightsBetween,
  parseISODate,
  spokenDay,
  timeAgo,
  toISODate,
} from '../dates';

describe('dates', () => {
  it('round-trips ISO days without time-zone drift', () => {
    expect(toISODate(parseISODate('2027-03-09'))).toBe('2027-03-09');
    expect(toISODate(parseISODate('2027-08-20T00:00:00.000Z'))).toBe('2027-08-20');
  });

  it('adds days across month and year boundaries', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('counts nights, including across a daylight-saving change', () => {
    expect(nightsBetween('2027-08-20', '2027-08-22')).toBe(2);
    expect(nightsBetween('2027-03-27', '2027-03-29')).toBe(2);
    expect(nightsBetween('2027-12-31', '2028-01-02')).toBe(2);
    expect(nightsBetween('2027-08-20', '2027-08-20')).toBe(0);
  });

  it('formats days', () => {
    expect(formatDay('2026-12-12')).toBe('12 Dec 2026');
    expect(formatDay('2026-12-11', true)).toBe('Fri, 11 Dec 2026');
    expect(formatDay(null)).toBe('');
    expect(formatDayShort('2026-12-05')).toBe('5 Dec');
    expect(spokenDay('2026-12-11')).toBe('Friday, 11 December 2026');
  });

  it('formats date ranges compactly', () => {
    expect(formatDateRange('2026-12-12', '2026-12-15')).toBe('12 - 15 Dec 2026');
    expect(formatDateRange('2026-12-28', '2027-01-02')).toBe('28 Dec 2026 - 2 Jan 2027');
    expect(formatDateRange('2026-11-28', '2026-12-02')).toBe('28 Nov - 2 Dec 2026');
    expect(formatDateRange(null, '2026-12-02')).toBe('');
  });

  it('formats clock times', () => {
    expect(formatClock('14:00')).toBe('2:00 PM');
    expect(formatClock('00:30')).toBe('12:30 AM');
    expect(formatClock('12:00')).toBe('12:00 PM');
    expect(formatClock(null)).toBe('');
  });

  it('knows month lengths', () => {
    expect(daysInMonth(2028, 1)).toBe(29);
    expect(daysInMonth(2027, 1)).toBe(28);
  });

  it('describes elapsed time', () => {
    const now = new Date('2026-12-05T12:00:00Z');
    expect(timeAgo('2026-12-05T11:59:40Z', now)).toBe('just now');
    expect(timeAgo('2026-12-05T11:30:00Z', now)).toBe('30 min ago');
    expect(timeAgo('2026-12-05T09:00:00Z', now)).toBe('3 h ago');
    expect(timeAgo('2026-12-04T11:00:00Z', now)).toBe('yesterday');
    expect(timeAgo('2026-12-02T11:00:00Z', now)).toBe('3 days ago');
  });
});

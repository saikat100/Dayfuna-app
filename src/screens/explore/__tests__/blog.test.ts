import { isHeadingLine } from '../BlogDetailScreen';

describe('isHeadingLine', () => {
  it('treats short unpunctuated lines as headings', () => {
    expect(isHeadingLine('Winter')).toBe(true);
    expect(isHeadingLine('Year-round essentials')).toBe(true);
    expect(isHeadingLine('Pack light.')).toBe(false);
    expect(isHeadingLine('A'.repeat(80))).toBe(false);
  });
});

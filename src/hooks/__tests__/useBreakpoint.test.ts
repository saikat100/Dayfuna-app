import { getBreakpoint, getResponsive } from '../useBreakpoint';

describe('breakpoints', () => {
  it('classifies widths', () => {
    expect(getBreakpoint(320)).toBe('phoneSmall');
    expect(getBreakpoint(359)).toBe('phoneSmall');
    expect(getBreakpoint(375)).toBe('phone');
    expect(getBreakpoint(430)).toBe('phone');
    expect(getBreakpoint(599)).toBe('phone');
    expect(getBreakpoint(600)).toBe('tablet');
    expect(getBreakpoint(1024)).toBe('tablet');
  });

  it('caps the content column on tablets only', () => {
    expect(getResponsive(390, 844).contentWidth).toBe(390);
    expect(getResponsive(820, 1180).contentWidth).toBe(720);
    expect(getResponsive(600, 900).contentWidth).toBe(600);
  });

  it('picks column counts and gutters', () => {
    expect(getResponsive(390, 844)).toMatchObject({ columns: 1, tileColumns: 2, gutter: 16, isTablet: false });
    expect(getResponsive(820, 1180)).toMatchObject({ columns: 2, tileColumns: 3, gutter: 24, isTablet: true });
    expect(getResponsive(1180, 820)).toMatchObject({ columns: 3, tileColumns: 4, isLandscape: true });
    expect(getResponsive(320, 568).isSmallPhone).toBe(true);
  });

  it('selects values by breakpoint with fallbacks', () => {
    expect(getResponsive(320, 568).select({ phone: 'p', tablet: 't' })).toBe('p');
    expect(getResponsive(320, 568).select({ phoneSmall: 's', phone: 'p' })).toBe('s');
    expect(getResponsive(820, 1180).select({ phone: 'p', tablet: 't' })).toBe('t');
    expect(getResponsive(820, 1180).select({ phone: 'p' })).toBe('p');
  });
});

import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { GUTTER, MAX_CONTENT_WIDTH } from '../theme';

export type Breakpoint = 'phoneSmall' | 'phone' | 'tablet';

/** < 360dp: iPhone SE/mini-class and 320dp Android. >= 600dp: tablets and unfolded foldables. */
export const BREAKPOINTS = { phone: 360, tablet: 600 } as const;

export function getBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  if (width < BREAKPOINTS.phone) return 'phoneSmall';
  return 'phone';
}

export interface ResponsiveInfo {
  breakpoint: Breakpoint;
  width: number;
  height: number;
  isLandscape: boolean;
  isSmallPhone: boolean;
  isTablet: boolean;
  /** Horizontal gutter: 16 on phones, 24 on tablets. */
  gutter: number;
  /** Width the content column should take: min(window, 720) on tablets. */
  contentWidth: number;
  /** Columns for card grids: 1 phone, 2 tablet, 3 wide tablet landscape. */
  columns: number;
  /** Columns for compact tiles (categories, photos): 2 phone, 3 tablet, 4 wide. */
  tileColumns: number;
  /** Pick a value by breakpoint; `phoneSmall` falls back to `phone`. */
  select: <T>(values: { phoneSmall?: T; phone: T; tablet?: T }) => T;
}

export function getResponsive(width: number, height: number): ResponsiveInfo {
  const breakpoint = getBreakpoint(width);
  const isTablet = breakpoint === 'tablet';
  const wide = width >= 900;
  return {
    breakpoint,
    width,
    height,
    isLandscape: width > height,
    isSmallPhone: breakpoint === 'phoneSmall',
    isTablet,
    gutter: isTablet ? 24 : GUTTER,
    contentWidth: isTablet ? Math.min(width, MAX_CONTENT_WIDTH) : width,
    columns: isTablet ? (wide ? 3 : 2) : 1,
    tileColumns: isTablet ? (wide ? 4 : 3) : 2,
    select: values => {
      if (isTablet) return values.tablet ?? values.phone;
      if (breakpoint === 'phoneSmall') return values.phoneSmall ?? values.phone;
      return values.phone;
    },
  };
}

/** Responsive info for the current window. Re-renders on rotation / split-screen resize. */
export function useResponsive(): ResponsiveInfo {
  const { width, height } = useWindowDimensions();
  return useMemo(() => getResponsive(width, height), [width, height]);
}

/** Just the breakpoint name. */
export function useBreakpoint(): Breakpoint {
  const { width } = useWindowDimensions();
  return getBreakpoint(width);
}

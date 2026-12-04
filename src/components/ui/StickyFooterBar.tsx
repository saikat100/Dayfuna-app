import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useTheme } from '../../theme';

export interface StickyFooterBarProps {
  children: React.ReactNode;
  /** Pad for the home indicator / gesture bar. Default true. */
  safeBottom?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Bar for a screen's main CTA (price + "Request to book"), pinned above the
 * home indicator. Pass it to `<Screen footer={...}>`; the content is centred
 * and capped to the tablet column width.
 */
export function StickyFooterBar({ children, safeBottom = true, style }: StickyFooterBarProps) {
  const { colors, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { gutter, contentWidth } = useResponsive();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: 12,
          paddingHorizontal: gutter,
          paddingBottom: safeBottom ? Math.max(insets.bottom, 12) : 12,
          ...shadows.elevated,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.06,
        },
        style,
      ]}>
      <View style={{ width: '100%', maxWidth: contentWidth, alignSelf: 'center' }}>{children}</View>
    </View>
  );
}

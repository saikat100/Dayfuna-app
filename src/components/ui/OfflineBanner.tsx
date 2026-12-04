import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WifiOff } from 'lucide-react-native';
import { useIsOnline } from '../../hooks/useNetworkStatus';
import { useTheme } from '../../theme';
import { Text } from './Text';

/**
 * Thin banner shown while the device is offline. Mounted once above the
 * navigation container (App.tsx). It sits under the status bar and pushes the
 * app down, so native safe-area insets below it read 0. Renders nothing online.
 */
export function OfflineBanner() {
  const online = useIsOnline();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingTop: insets.top + 8,
        paddingBottom: 8,
        paddingHorizontal: 16,
        backgroundColor: colors.text,
      }}>
      <WifiOff size={16} color={colors.background} />
      <Text variant="label" style={{ color: colors.background }} maxScale={1.2}>
        No internet connection
      </Text>
    </View>
  );
}

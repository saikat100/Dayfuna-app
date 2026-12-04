import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Bunting, Logo } from '../components/ui';
import { useTheme } from '../theme';

/** Shown while the stored session is checked. Matches the native launch screen. */
export function SplashScreen() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, backgroundColor: colors.background }}>
      <Logo variant="full" height={64} />
      <Bunting width={96} height={20} />
      <ActivityIndicator color={colors.primary} accessibilityLabel="Loading" />
    </View>
  );
}

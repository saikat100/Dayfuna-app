import React from 'react';
import { Linking, View } from 'react-native';
import { Monitor } from 'lucide-react-native';
import { Button, Logo, Screen, Text } from '../components/ui';
import { WEB_BASE_URL } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme';

/** ADMIN accounts are managed on the web: the app only offers a pointer and sign-out. */
export function AdminNoticeScreen() {
  const { logout } = useAuth();
  const { colors } = useTheme();
  return (
    <Screen scroll topPadding={48}>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <Logo variant="full" height={56} />
        <View
          style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Monitor size={32} color={colors.primary} />
        </View>
        <Text variant="title" align="center" accessibilityRole="header">
          Use the web dashboard
        </Text>
        <Text variant="body" color="textMuted" align="center">
          Admin accounts are managed on dayfuna.com. Sign in there to review hosts, listings and bookings.
        </Text>
        <Button title="Open dayfuna.com" onPress={() => Linking.openURL(WEB_BASE_URL)} fullWidth />
        <Button title="Sign out" variant="ghost" onPress={logout} fullWidth />
      </View>
    </Screen>
  );
}

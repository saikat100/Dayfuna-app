import React from 'react';
import { View } from 'react-native';
import { X } from 'lucide-react-native';
import { useDismissAuth } from '../../components/auth/AuthLayout';
import { Bunting, Button, IconButton, Logo, PaintedFrame, Screen, Text } from '../../components/ui';
import { useResponsive } from '../../hooks/useBreakpoint';
import type { RootStackScreenProps } from '../../navigation/types';

/** Entry to the auth flow for signed-out visitors (Account tab). Browsing never requires an account. */
export function WelcomeScreen({ navigation }: RootStackScreenProps<'Welcome'>) {
  const dismiss = useDismissAuth();
  // Tall phones and tablets: push the content down so the screen is not top-heavy over an empty half.
  const { height } = useResponsive();
  const lead = Math.round(Math.min(120, Math.max(24, (height - 700) / 3)) / 4) * 4;
  return (
    <Screen scroll topPadding={4} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
        <Logo variant="full" height={34} />
        <IconButton icon={X} accessibilityLabel="Close" onPress={dismiss} style={{ marginRight: -8 }} />
      </View>
      <View style={{ alignItems: 'center', marginTop: lead, marginBottom: 28 }}>
        <PaintedFrame paint="marigold" tilt={-1.5} style={{ alignSelf: 'stretch' }}>
          <View style={{ gap: 8, alignItems: 'center', paddingVertical: 8 }}>
            <Text variant="title" align="center" accessibilityRole="header">
              Find your next stay or trip
            </Text>
            <Text variant="body" color="textMuted" align="center">
              Apartments, houses, hotels and travel packages from verified hosts across Bangladesh.
            </Text>
          </View>
        </PaintedFrame>
        <View style={{ marginTop: 20 }}>
          <Bunting width={128} height={20} />
        </View>
      </View>
      <View style={{ gap: 12 }}>
        <Button title="Create an account" size="lg" fullWidth onPress={() => navigation.navigate('Register')} />
        <Button title="Sign in" size="lg" variant="secondary" fullWidth onPress={() => navigation.navigate('Login')} />
        <Button title="Keep browsing" variant="ghost" fullWidth onPress={dismiss} />
      </View>
      <Text variant="caption" color="textSubtle" align="center" style={{ marginTop: 24 }}>
        You need an account to request a stay, message a host and keep your trips in one place.
      </Text>
    </Screen>
  );
}

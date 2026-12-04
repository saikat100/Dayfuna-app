import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { X } from 'lucide-react-native';
import type { RootStackParamList } from '../../navigation/types';
import { IconButton, Logo, Screen, Text } from '../ui';

export interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Show the logo above the title. Default true. */
  logo?: boolean;
  /** Show a close (X) button that dismisses the auth modal. Default true. */
  closable?: boolean;
  /** Content under the form (links to other auth screens). */
  footer?: React.ReactNode;
}

/** Closes the auth modal: back when there is history, else to the tabs. */
export function useDismissAuth() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('Tabs'));
}

/** Shared frame for Login / Register / Forgot / Reset: close button, logo, heading, keyboard-safe scroll. */
export function AuthLayout({ title, subtitle, children, logo = true, closable = true, footer }: AuthLayoutProps) {
  const dismiss = useDismissAuth();
  return (
    <Screen scroll topPadding={4} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }}>
        {logo ? <Logo variant="full" height={34} /> : <View />}
        {closable ? <IconButton icon={X} accessibilityLabel="Close" onPress={dismiss} style={{ marginRight: -8 }} /> : null}
      </View>
      <View style={{ marginTop: 20, marginBottom: 24, gap: 6 }}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="body" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      <View style={{ gap: 16 }}>{children}</View>
      {footer ? <View style={{ marginTop: 24 }}>{footer}</View> : null}
    </Screen>
  );
}

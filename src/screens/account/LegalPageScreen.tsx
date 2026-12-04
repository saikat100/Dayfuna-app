import React, { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { ExternalLink, Mail } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { Button, Screen, Skeleton, Text } from '../../components/ui';
import { LEGAL_URLS, SUPPORT_EMAIL } from '../../config/env';
import type { LegalPageKey, RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const TITLE: Record<LegalPageKey, string> = { privacy: 'Privacy Policy', terms: 'Terms of Service', support: 'Help and support' };
const BLURB: Record<LegalPageKey, string> = {
  privacy: 'Our Privacy Policy explains what we collect, why, and the choices you have, including deleting your account from the app.',
  terms: 'Our Terms of Service explain how bookings, hosts and guests work on Dayfuna.',
  support: 'Questions about a booking, your account or a host? Write to us and we will get back to you.',
};

/** In-app view of the web page, with a native fallback when it cannot load (offline or the page is down). */
export function LegalPageScreen({ navigation, route }: RootStackScreenProps<'LegalPage'>) {
  const page = route.params.page;
  const url = LEGAL_URLS[page];
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    navigation.setOptions({ title: TITLE[page] });
  }, [navigation, page]);

  if (failed) {
    return (
      <Screen scroll topPadding={16}>
        <View style={{ gap: 16 }}>
          <Text variant="title" accessibilityRole="header">
            {TITLE[page]}
          </Text>
          <Text variant="body" color="textMuted">
            {BLURB[page]}
          </Text>
          <Text variant="bodySmall" color="textMuted">
            The page could not be loaded right now. Check your connection, or open it in your browser.
          </Text>
          <Button title="Try again" variant="secondary" onPress={() => { setFailed(false); setLoading(true); }} />
          <Button title="Open in browser" icon={ExternalLink} variant="ghost" onPress={() => Linking.openURL(url)} />
          <Button title={`Email ${SUPPORT_EMAIL}`} icon={Mail} variant="ghost" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <WebView
        source={{ uri: url }}
        style={{ flex: 1, backgroundColor: colors.background }}
        onLoadEnd={() => setLoading(false)}
        onError={() => setFailed(true)}
        onHttpError={e => {
          if (e.nativeEvent.statusCode >= 400) setFailed(true);
        }}
        // Stay on dayfuna.com inside the app; anything else opens in the system browser.
        onShouldStartLoadWithRequest={req => {
          if (req.url.startsWith(url) || req.url.startsWith('about:')) return true;
          if (req.url.startsWith('mailto:') || req.url.startsWith('tel:') || !req.url.startsWith('https://dayfuna.com')) {
            Linking.openURL(req.url).catch(() => {});
            return false;
          }
          return true;
        }}
        accessibilityLabel={TITLE[page]}
      />
      {loading ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: 16, gap: 12, backgroundColor: colors.background }}>
          <Skeleton height={28} width="60%" />
          <Skeleton height={14} />
          <Skeleton height={14} />
          <Skeleton height={14} width="80%" />
        </View>
      ) : null}
    </Screen>
  );
}

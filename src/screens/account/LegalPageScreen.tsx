import React, { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { ExternalLink, Mail } from 'lucide-react-native';
import { WebView } from 'react-native-webview';
import { Button, Screen, Skeleton, Text } from '../../components/ui';
import { LEGAL_URLS, SUPPORT_EMAIL } from '../../config/env';
import { useIsOnline } from '../../hooks/useNetworkStatus';
import { LEGAL_INJECTED_JS, LEGAL_READY, isInAppLegalUrl } from '../../lib/legalWeb';
import { COMMUNITY_RULES_LONG, COMMUNITY_RULES_SHORT, COMMUNITY_RULES_TITLE } from '../../lib/moderation';
import type { LegalPageKey, RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const TITLE: Record<LegalPageKey, string> = { privacy: 'Privacy Policy', terms: 'Terms of Service', support: 'Help and support' };
const BLURB: Record<LegalPageKey, string> = {
  privacy: 'Our Privacy Policy explains what we collect, why, and the choices you have, including deleting your account from the app.',
  terms: 'Our Terms of Service explain how bookings, hosts and guests work on Dayfuna.',
  support: 'Questions about a booking, your account or a host? Write to us and we will get back to you.',
};

const LOAD_TIMEOUT_MS = 20000;
/** If the page body never reports in (the site changed), show it anyway after this long. */
const READY_FALLBACK_MS = 2500;

/**
 * In-app view of the live dayfuna.com page (`/privacy`, `/terms`, `/contact`) with the
 * site's own header, footer and draft notice hidden. Falls back to a native screen
 * with retry / browser / email when it cannot load (offline, 4xx/5xx, timeout).
 */
export function LegalPageScreen({ navigation, route }: RootStackScreenProps<'LegalPage'>) {
  const page = route.params.page;
  const url = LEGAL_URLS[page];
  const { colors, radius } = useTheme();
  const online = useIsOnline();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const showRules = page !== 'privacy';

  useEffect(() => {
    navigation.setOptions({ title: TITLE[page] });
  }, [navigation, page]);

  // A page that never finishes is as bad as one that fails.
  useEffect(() => {
    if (failed || ready) return;
    const t = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [failed, ready, attempt]);

  const retry = () => {
    setFailed(false);
    setReady(false);
    setAttempt(n => n + 1);
  };

  if (failed || !online) {
    return (
      <Screen scroll topPadding={16}>
        <View style={{ gap: 16 }}>
          <Text variant="title" accessibilityRole="header">
            {TITLE[page]}
          </Text>
          <Text variant="body" color="textMuted">
            {BLURB[page]}
          </Text>
          {showRules ? (
            <View style={{ padding: 12, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }}>
              <Text variant="bodySmall" color="textMuted">
                {COMMUNITY_RULES_TITLE}: {COMMUNITY_RULES_LONG}
              </Text>
            </View>
          ) : null}
          <Text variant="bodySmall" color="textMuted" accessibilityLiveRegion="polite">
            {online ? 'The page could not be loaded right now. Try again, or open it in your browser.' : 'You are offline. Connect to the internet to read the full page.'}
          </Text>
          <Button title="Try again" variant="secondary" onPress={retry} />
          <Button title="Open in browser" icon={ExternalLink} variant="ghost" onPress={() => Linking.openURL(url)} />
          <Button title={`Email ${SUPPORT_EMAIL}`} icon={Mail} variant="ghost" onPress={() => Linking.openURL(`mailto:${SUPPORT_EMAIL}`)} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <WebView
        key={attempt}
        source={{ uri: url }}
        style={{ flex: 1, backgroundColor: colors.background }}
        injectedJavaScriptBeforeContentLoaded={LEGAL_INJECTED_JS}
        injectedJavaScriptBeforeContentLoadedForMainFrameOnly
        onMessage={e => {
          if (e.nativeEvent.data === LEGAL_READY) setReady(true);
        }}
        // Safety net when the page body marker never arrives.
        onLoadEnd={() => setTimeout(() => setReady(true), READY_FALLBACK_MS)}
        onError={() => setFailed(true)}
        onHttpError={e => {
          if (e.nativeEvent.statusCode >= 400) setFailed(true);
        }}
        onContentProcessDidTerminate={retry}
        onRenderProcessGone={retry}
        setSupportMultipleWindows={false}
        // Stay on this page inside the app; any other link opens in the system browser.
        onShouldStartLoadWithRequest={req => {
          if (isInAppLegalUrl(req.url, url)) return true;
          Linking.openURL(req.url).catch(() => undefined);
          return false;
        }}
        accessibilityLabel={TITLE[page]}
      />
      {showRules ? (
        <View style={{ paddingHorizontal: 16, paddingVertical: 8, backgroundColor: colors.surfaceMuted, borderTopWidth: 1, borderTopColor: colors.border }}>
          <Text variant="caption" color="textMuted">
            {COMMUNITY_RULES_TITLE}: {COMMUNITY_RULES_SHORT}
          </Text>
        </View>
      ) : null}
      {!ready ? (
        <View
          pointerEvents="none"
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Loading ${TITLE[page]}`}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, padding: 16, gap: 12, backgroundColor: colors.background }}>
          <Skeleton height={28} width="60%" />
          <Skeleton height={14} />
          <Skeleton height={14} />
          <Skeleton height={14} width="80%" />
          <Skeleton height={14} />
          <Skeleton height={14} width="70%" />
        </View>
      ) : null}
    </Screen>
  );
}

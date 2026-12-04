import type { Edge } from 'react-native-safe-area-context';
import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FileText, Globe, Info, LifeBuoy, ShieldCheck, Trash2, UserX } from 'lucide-react-native';
import { SettingsGroup } from '../../components/account/SettingsGroup';
import { Card, ListRow, Screen, SegmentedControl, Text } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { APP_BUILD, APP_VERSION } from '../../config/env';
import { COMMUNITY_RULES_LONG, COMMUNITY_RULES_TITLE } from '../../lib/moderation';
import { setAppearance, useAppearancePref, type AppearancePref } from '../../lib/appearance';
import type { RootStackParamList } from '../../navigation/types';

const OPTIONS: Array<{ value: AppearancePref; label: string }> = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function SettingsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuth();
  const pref = useAppearancePref();
  return (
    <Screen edges={PUSHED_EDGES} scroll topPadding={12} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 20 }}>
        <View style={{ gap: 8 }}>
          <Text variant="overline" color="textSubtle" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
            Appearance
          </Text>
          <Card>
            <SegmentedControl options={OPTIONS} value={pref} onChange={setAppearance} accessibilityLabel="Appearance" />
            <Text variant="caption" color="textMuted" style={{ marginTop: 10 }}>
              {pref === 'system' ? 'Matches your phone setting.' : `Always ${pref}, whatever your phone is set to.`}
            </Text>
          </Card>
        </View>

        <SettingsGroup title="Language">
          <ListRow icon={Globe} title="English" subtitle="More languages are planned" noChevron />
        </SettingsGroup>

        {isAuthenticated ? (
          <SettingsGroup title="Safety">
            <ListRow icon={UserX} title="Blocked users" subtitle="People you blocked in conversations" onPress={() => navigation.navigate('BlockedUsers')} />
          </SettingsGroup>
        ) : null}

        <SettingsGroup title="Legal and help">
          <ListRow icon={FileText} title="Terms of Service" onPress={() => navigation.navigate('LegalPage', { page: 'terms' })} />
          <ListRow icon={ShieldCheck} title="Privacy Policy" onPress={() => navigation.navigate('LegalPage', { page: 'privacy' })} />
          <ListRow icon={LifeBuoy} title="Help and support" subtitle="Report a problem or abuse to the Dayfuna team" onPress={() => navigation.navigate('LegalPage', { page: 'support' })} />
        </SettingsGroup>
        <Text variant="caption" color="textMuted" style={{ paddingHorizontal: 4 }}>
          {COMMUNITY_RULES_TITLE}: {COMMUNITY_RULES_LONG}
        </Text>

        <SettingsGroup title="About">
          <ListRow icon={Info} title="About Dayfuna" subtitle={`Version ${APP_VERSION} (${APP_BUILD})`} onPress={() => navigation.navigate('About')} />
        </SettingsGroup>

        {isAuthenticated ? (
          <SettingsGroup title="Danger zone">
            <ListRow icon={Trash2} title="Delete account" subtitle="Permanently remove your account and data" destructive onPress={() => navigation.navigate('DeleteAccount')} />
          </SettingsGroup>
        ) : null}
      </View>
    </Screen>
  );
}

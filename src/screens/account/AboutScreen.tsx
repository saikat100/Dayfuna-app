import type { Edge } from 'react-native-safe-area-context';
import React from 'react';
import { Linking, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FileText, Globe, Mail, ShieldCheck, Trash2 } from 'lucide-react-native';
import { SettingsGroup } from '../../components/account/SettingsGroup';
import { COMMUNITY_RULES_LONG, COMMUNITY_RULES_TITLE } from '../../lib/moderation';
import { Bunting, ListRow, Logo, Screen, Text } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { APP_BUILD, APP_VERSION, SUPPORT_EMAIL, WEB_BASE_URL } from '../../config/env';
import type { RootStackParamList } from '../../navigation/types';

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function AboutScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuth();
  return (
    <Screen edges={PUSHED_EDGES} scroll topPadding={16} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 24 }}>
        <View style={{ alignItems: 'center', gap: 12 }}>
          <Logo variant="full" height={56} />
          <Bunting width={112} height={16} />
          <Text variant="body" color="textMuted" align="center">
            Stays and trips, booked with verified hosts. Apartments, houses, hotels and travel packages across Bangladesh.
          </Text>
          <Text variant="caption" color="textSubtle" accessibilityLabel={`Version ${APP_VERSION}, build ${APP_BUILD}`}>
            Version {APP_VERSION} ({APP_BUILD})
          </Text>
        </View>
        <SettingsGroup>
          <ListRow icon={FileText} title="Terms of Service" onPress={() => navigation.navigate('LegalPage', { page: 'terms' })} />
          <ListRow icon={ShieldCheck} title="Privacy Policy" onPress={() => navigation.navigate('LegalPage', { page: 'privacy' })} />
          <ListRow icon={Mail} title="Contact support" subtitle={SUPPORT_EMAIL} onPress={() => navigation.navigate('LegalPage', { page: 'support' })} />
          <ListRow icon={Globe} title="dayfuna.com" onPress={() => Linking.openURL(WEB_BASE_URL)} noChevron />
        </SettingsGroup>
        <Text variant="caption" color="textMuted" align="center" style={{ paddingHorizontal: 8 }}>
          {COMMUNITY_RULES_TITLE}: {COMMUNITY_RULES_LONG}
        </Text>
        {isAuthenticated ? (
          <SettingsGroup>
            <ListRow icon={Trash2} title="Delete account" subtitle="Permanently remove your account" destructive onPress={() => navigation.navigate('DeleteAccount')} />
          </SettingsGroup>
        ) : null}
      </View>
    </Screen>
  );
}

import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Bell,
  Briefcase,
  CircleHelp,
  Heart,
  Info,
  LogOut,
  Palette,
  Plane,
  Trash2,
  UserPen,
  Wrench,
} from 'lucide-react-native';
import { SettingsGroup } from '../../components/account/SettingsGroup';
import { Avatar, Badge, Button, Card, CountBadge, ListRow, Screen, Text, useConfirm, useToast } from '../../components/ui';
import { useAppMode } from '../../context/AppModeContext';
import { useAuth } from '../../context/AuthContext';
import { useBadges } from '../../context/BadgeContext';
import { useFavourites } from '../../hooks/useFavourites';
import type { RootStackParamList } from '../../navigation/types';

/** Used by both the guest `Account` tab and the host `HostAccount` tab. */
export function AccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated, user, logout, isHost } = useAuth();
  const { mode, setMode, canSwitch } = useAppMode();
  const { unreadNotifications } = useBadges();
  const { items: favourites } = useFavourites();
  const confirm = useConfirm();
  const toast = useToast();

  const signOut = async () => {
    const ok = await confirm({ title: 'Sign out?', message: 'You can sign back in any time.', confirmLabel: 'Sign out', cancelLabel: 'Stay signed in' });
    if (!ok) return;
    await logout();
    toast.info('You are signed out');
  };

  const hostingNow = mode === 'host';

  return (
    <Screen scroll topPadding={8} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ gap: 20 }}>
        <Text variant="title" accessibilityRole="header">
          Account
        </Text>

        {isAuthenticated && user ? (
          <Card onPress={() => navigation.navigate('EditProfile')} accessibilityLabel={`${user.name}, ${user.email}. Edit profile`}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar name={user.name} uri={user.avatar} size={64} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="heading" numberOfLines={1}>
                  {user.name}
                </Text>
                <Text variant="bodySmall" color="textMuted" numberOfLines={1}>
                  {user.email}
                </Text>
                <Badge label={isHost ? 'Host' : 'Guest'} tone={isHost ? 'accent' : 'info'} size="sm" style={{ marginTop: 4 }} />
              </View>
            </View>
          </Card>
        ) : (
          <Card>
            <View style={{ gap: 12 }}>
              <Text variant="heading">Sign in to Dayfuna</Text>
              <Text variant="bodySmall" color="textMuted">
                Request stays, message hosts and keep your trips in one place.
              </Text>
              <Button title="Sign in or create account" fullWidth onPress={() => navigation.navigate('Welcome')} />
            </View>
          </Card>
        )}

        {canSwitch ? (
          <SettingsGroup title="Hosting">
            <ListRow
              icon={hostingNow ? Plane : Briefcase}
              title={hostingNow ? 'Switch to traveling' : 'Switch to hosting'}
              subtitle={hostingNow ? 'Book and manage your own trips' : 'Manage your listings and booking requests'}
              onPress={() => setMode(hostingNow ? 'guest' : 'host')}
            />
          </SettingsGroup>
        ) : null}

        <SettingsGroup title="Your account">
          {isAuthenticated ? <ListRow icon={UserPen} title="Edit profile" subtitle="Name and phone" onPress={() => navigation.navigate('EditProfile')} /> : null}
          {isAuthenticated ? (
            <ListRow
              icon={Bell}
              title="Notifications"
              trailing={<CountBadge count={unreadNotifications} />}
              onPress={() => navigation.navigate('Notifications')}
              accessibilityLabel={unreadNotifications > 0 ? `Notifications, ${unreadNotifications} unread` : 'Notifications'}
            />
          ) : null}
          <ListRow icon={Heart} title="Favourites" subtitle={favourites.length > 0 ? `${favourites.length} saved` : 'Saved on this device'} onPress={() => navigation.navigate('Favourites')} />
        </SettingsGroup>

        <SettingsGroup title="App">
          <ListRow icon={Palette} title="Settings" subtitle="Appearance, language, legal" onPress={() => navigation.navigate('Settings')} />
          <ListRow icon={CircleHelp} title="Help and support" onPress={() => navigation.navigate('LegalPage', { page: 'support' })} />
          <ListRow icon={Info} title="About Dayfuna" onPress={() => navigation.navigate('About')} />
          {__DEV__ ? <ListRow icon={Wrench} title="Design gallery (dev)" onPress={() => navigation.navigate('DesignGallery')} /> : null}
        </SettingsGroup>

        {isAuthenticated ? (
          <SettingsGroup>
            <ListRow icon={LogOut} title="Sign out" onPress={signOut} noChevron />
            <ListRow icon={Trash2} title="Delete account" subtitle="Permanently remove your account" destructive onPress={() => navigation.navigate('DeleteAccount')} />
          </SettingsGroup>
        ) : null}
      </View>
    </Screen>
  );
}

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Compass, Luggage, MessageCircle, User } from 'lucide-react-native';
import { useBadges } from '../context/BadgeContext';
import { AccountScreen } from '../screens/account/AccountScreen';
import { HomeScreen } from '../screens/explore/HomeScreen';
import { InboxScreen } from '../screens/messages/InboxScreen';
import { TripsListScreen } from '../screens/trips/TripsListScreen';
import { useTheme } from '../theme';
import { tabBadge, tabIcon, tabScreenOptions } from './tabOptions';
import type { GuestTabParamList } from './types';

const Tab = createBottomTabNavigator<GuestTabParamList>();

export function GuestTabs() {
  const theme = useTheme();
  const { unreadMessages, unreadNotifications } = useBadges();
  return (
    <Tab.Navigator screenOptions={tabScreenOptions(theme)}>
      <Tab.Screen name="Explore" component={HomeScreen} options={{ title: 'Explore', tabBarIcon: tabIcon(Compass) }} />
      <Tab.Screen name="Trips" component={TripsListScreen} options={{ title: 'Trips', tabBarIcon: tabIcon(Luggage) }} />
      <Tab.Screen
        name="Messages"
        component={InboxScreen}
        options={{ title: 'Messages', tabBarIcon: tabIcon(MessageCircle), tabBarBadge: tabBadge(unreadMessages) }}
      />
      <Tab.Screen
        name="Account"
        component={AccountScreen}
        options={{ title: 'Account', tabBarIcon: tabIcon(User), tabBarBadge: tabBadge(unreadNotifications) }}
      />
    </Tab.Navigator>
  );
}

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { CalendarDays, House, LayoutDashboard, MessageCircle, User } from 'lucide-react-native';
import { useBadges } from '../context/BadgeContext';
import { AccountScreen } from '../screens/account/AccountScreen';
import { BookingsScreen } from '../screens/host/BookingsScreen';
import { DashboardScreen } from '../screens/host/DashboardScreen';
import { ListingsScreen } from '../screens/host/ListingsScreen';
import { InboxScreen } from '../screens/messages/InboxScreen';
import { useTheme } from '../theme';
import { tabBadge, tabIcon, tabScreenOptions } from './tabOptions';
import type { HostTabParamList } from './types';

const Tab = createBottomTabNavigator<HostTabParamList>();

export function HostTabs() {
  const theme = useTheme();
  const { unreadMessages, unreadNotifications } = useBadges();
  return (
    <Tab.Navigator screenOptions={tabScreenOptions(theme)}>
      <Tab.Screen name="HostDashboard" component={DashboardScreen} options={{ title: 'Today', tabBarIcon: tabIcon(LayoutDashboard) }} />
      <Tab.Screen name="HostListings" component={ListingsScreen} options={{ title: 'Listings', tabBarIcon: tabIcon(House) }} />
      <Tab.Screen name="HostBookings" component={BookingsScreen} options={{ title: 'Bookings', tabBarIcon: tabIcon(CalendarDays) }} />
      <Tab.Screen
        name="HostMessages"
        component={InboxScreen}
        options={{ title: 'Messages', tabBarIcon: tabIcon(MessageCircle), tabBarBadge: tabBadge(unreadMessages) }}
      />
      <Tab.Screen
        name="HostAccount"
        component={AccountScreen}
        options={{ title: 'Account', tabBarIcon: tabIcon(User), tabBarBadge: tabBadge(unreadNotifications) }}
      />
    </Tab.Navigator>
  );
}

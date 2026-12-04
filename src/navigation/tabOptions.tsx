import React from 'react';
import type { BottomTabNavigationOptions } from '@react-navigation/bottom-tabs';
import type { LucideIcon } from 'lucide-react-native';
import { badgeCount } from '../lib/format';
import { fonts, type Theme } from '../theme';

/** Shared bottom-tab styling: safe-area aware (handled by the navigator), 12pt labels, token colours. */
export function tabScreenOptions(theme: Theme): BottomTabNavigationOptions {
  const { colors } = theme;
  return {
    headerShown: false,
    tabBarActiveTintColor: colors.primary,
    tabBarInactiveTintColor: colors.tabIconInactive,
    tabBarHideOnKeyboard: true,
    tabBarStyle: { backgroundColor: colors.tabBar, borderTopColor: colors.border },
    tabBarLabelStyle: { fontFamily: fonts.bodySemibold, fontSize: 12 },
    tabBarAllowFontScaling: true,
    tabBarBadgeStyle: {
      backgroundColor: colors.accent,
      color: colors.textOnAccent,
      fontFamily: fonts.bodyBold,
      fontSize: 11,
    },
  };
}

export function tabIcon(Icon: LucideIcon) {
  return function TabIcon({ color, size, focused }: { color: string; size: number; focused: boolean }) {
    return <Icon color={color} size={size} strokeWidth={focused ? 2.5 : 2} />;
  };
}

/** `undefined` hides the badge. */
export function tabBadge(count: number): string | undefined {
  const text = badgeCount(count);
  return text || undefined;
}

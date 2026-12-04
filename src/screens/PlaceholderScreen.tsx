import React from 'react';
import { View } from 'react-native';
import { Construction } from 'lucide-react-native';
import { Screen, Text } from '../components/ui';
import { useTheme } from '../theme';

export interface PlaceholderScreenProps {
  /** Screen title as the user will read it. */
  title: string;
  /** Route name, so the shell is easy to inspect. */
  route: string;
  /** Route params to echo while the real screen is not built. */
  params?: object;
  children?: React.ReactNode;
}

/**
 * Stand-in for screens that feature work has not built yet. Replace the whole
 * file body with the real screen; keep the exported component name so the
 * navigator registration does not change.
 */
export function PlaceholderScreen({ title, route, params, children }: PlaceholderScreenProps) {
  const { colors, radius } = useTheme();
  return (
    <Screen scroll topPadding={24}>
      <View style={{ gap: 12 }}>
        <View
          style={{ width: 48, height: 48, borderRadius: radius.lg, backgroundColor: colors.actionSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Construction size={24} color={colors.textOnActionSoft} />
        </View>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        <Text variant="bodySmall" color="textMuted">
          Placeholder for route "{route}". Not built yet.
        </Text>
        {params && Object.keys(params).length > 0 ? (
          <Text variant="caption" color="textSubtle">
            {JSON.stringify(params)}
          </Text>
        ) : null}
        {children}
      </View>
    </Screen>
  );
}

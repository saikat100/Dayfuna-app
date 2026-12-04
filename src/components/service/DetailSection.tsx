import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme';
import { Text } from '../ui';

/** Titled block on the listing and host screens, divided from the next by a rule. */
export function DetailSection({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={{ paddingVertical: 20, gap: 12, borderBottomWidth: last ? 0 : 1, borderBottomColor: colors.border }}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

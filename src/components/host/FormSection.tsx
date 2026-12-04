import React from 'react';
import { View } from 'react-native';
import { Card, Text } from '../ui';

/** Titled card grouping related fields in a long form. */
export function FormSection({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Card variant="outlined" padding={16} style={{ gap: 14 }}>
      <View style={{ gap: 2 }}>
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
        {hint ? (
          <Text variant="bodySmall" color="textMuted">
            {hint}
          </Text>
        ) : null}
      </View>
      {children}
    </Card>
  );
}

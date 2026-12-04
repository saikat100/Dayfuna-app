import React from 'react';
import { View } from 'react-native';
import { Card, Divider, Text } from '../ui';

/** Titled card holding ListRows, with hairlines between them. */
export function SettingsGroup({ title, children }: { title?: string; children: React.ReactNode }) {
  const rows = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={{ gap: 8 }}>
      {title ? (
        <Text variant="overline" color="textSubtle" accessibilityRole="header" style={{ paddingHorizontal: 4 }}>
          {title}
        </Text>
      ) : null}
      <Card padding={0}>
        {rows.map((row, i) => (
          <React.Fragment key={i}>
            {i > 0 ? <Divider inset={64} /> : null}
            {row}
          </React.Fragment>
        ))}
      </Card>
    </View>
  );
}

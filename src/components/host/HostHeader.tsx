import React from 'react';
import { View } from 'react-native';
import { Repeat } from 'lucide-react-native';
import { Button, Text } from '../ui';

export interface HostHeaderProps {
  title: string;
  subtitle?: string;
  /** Right-hand action (for example "New listing"). */
  action?: React.ReactNode;
}

/** Large page title for host tab screens (tabs have no native header). */
export function HostHeader({ title, subtitle, action }: HostHeaderProps) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingTop: 12, paddingBottom: 12 }}>
      <View style={{ flex: 1 }}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

/** Obvious way back to traveling from any host tab. */
export function SwitchToGuestButton({ onPress }: { onPress: () => void }) {
  return <Button title="Travel mode" variant="ghost" size="sm" icon={Repeat} onPress={onPress} accessibilityLabel="Switch to traveling as a guest" />;
}

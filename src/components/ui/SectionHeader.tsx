import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  /** Right-hand link ("See all"). */
  actionLabel?: string;
  onAction?: () => void;
  /** Spoken label of the action when "See all" is ambiguous ("See all stays"). */
  actionAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function SectionHeader({ title, subtitle, actionLabel, onAction, actionAccessibilityLabel, style }: SectionHeaderProps) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 }, style]}>
      <View style={{ flex: 1 }}>
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? (
          <Text variant="bodySmall" color="textMuted">
            {subtitle}
          </Text>
        ) : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityLabel={actionAccessibilityLabel ?? actionLabel}
          hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
          style={{ minHeight: 32, justifyContent: 'center' }}>
          <Text variant="label" color="primary" weight="bold">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { Inbox, type LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Button } from './Button';
import { Text } from './Text';

export interface EmptyStateProps {
  title: string;
  /** One plain sentence on what to do next. */
  message?: string;
  icon?: LucideIcon;
  /** Primary recovery action ("Search stays"). */
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({ title, message, icon: Icon = Inbox, actionLabel, onAction, style }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View accessible={false} style={[{ alignItems: 'center', paddingHorizontal: 32, paddingVertical: 48, gap: 12 }, style]}>
      <View
        style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={32} color={colors.primary} strokeWidth={1.75} />
      </View>
      <Text variant="heading" align="center" accessibilityRole="header">
        {title}
      </Text>
      {message ? (
        <Text variant="body" color="textMuted" align="center">
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} style={{ marginTop: 8, alignSelf: 'center' }} /> : null}
    </View>
  );
}

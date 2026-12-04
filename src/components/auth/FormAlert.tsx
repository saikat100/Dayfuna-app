import React from 'react';
import { View } from 'react-native';
import { CircleAlert, CircleCheck, Info } from 'lucide-react-native';
import { Text } from '../ui';
import { useTheme } from '../../theme';

export interface FormAlertProps {
  message?: string | null;
  tone?: 'danger' | 'success' | 'info';
}

/** Inline banner for form-level messages (server errors, "check your email"). Announced to screen readers. */
export function FormAlert({ message, tone = 'danger' }: FormAlertProps) {
  const { colors, radius } = useTheme();
  if (!message) return null;
  const palette = {
    danger: { bg: colors.dangerSoft, fg: 'textOnDangerSoft', Icon: CircleAlert },
    success: { bg: colors.successSoft, fg: 'textOnSuccessSoft', Icon: CircleCheck },
    info: { bg: colors.infoSoft, fg: 'textOnInfoSoft', Icon: Info },
  } as const;
  const p = palette[tone];
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="assertive"
      style={{ flexDirection: 'row', gap: 10, padding: 12, borderRadius: radius.lg, backgroundColor: p.bg, alignItems: 'flex-start' }}>
      <p.Icon size={20} color={colors[p.fg]} style={{ marginTop: 1 }} />
      <Text variant="bodySmall" color={p.fg} style={{ flex: 1 }}>
        {message}
      </Text>
    </View>
  );
}

import React from 'react';
import { View } from 'react-native';
import { Check, Circle } from 'lucide-react-native';
import { Text } from '../ui';
import { useTheme } from '../../theme';
import { passwordChecks } from './schemas';

/** Live password rules. Met rules show a check and read "met" (state is never colour alone). */
export function PasswordChecklist({ value }: { value: string }) {
  const { colors } = useTheme();
  const checks = passwordChecks(value);
  return (
    <View accessible accessibilityLabel={`Password rules. ${checks.map(c => `${c.label}: ${c.met ? 'met' : 'not met'}`).join('. ')}`} style={{ gap: 4 }}>
      {checks.map(c => (
        <View key={c.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} importantForAccessibility="no-hide-descendants">
          {c.met ? <Check size={16} color={colors.success} strokeWidth={3} /> : <Circle size={16} color={colors.textSubtle} />}
          <Text variant="caption" color={c.met ? 'textOnSuccessSoft' : 'textMuted'}>
            {c.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

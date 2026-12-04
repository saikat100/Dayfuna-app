import React from 'react';
import { View } from 'react-native';
import { Building2, Check, User, type LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../theme';
import { Pressable, Text } from '../ui';

export type SignUpRole = 'USER' | 'AGENCY';

const OPTIONS: Array<{ value: SignUpRole; title: string; text: string; Icon: LucideIcon }> = [
  { value: 'USER', title: 'I want to book', text: 'Find apartments, houses, hotels and travel packages, and message the host.', Icon: User },
  { value: 'AGENCY', title: 'I host stays or trips', text: 'List your apartment, house, hotel or packages and manage booking requests.', Icon: Building2 },
];

/** Guest-or-host choice at sign up (role USER vs AGENCY). Radio semantics; the selected card shows a check. */
export function RoleCards({ value, onChange }: { value: SignUpRole; onChange: (role: SignUpRole) => void }) {
  const { colors, radius } = useTheme();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="How will you use Dayfuna?" style={{ gap: 10 }}>
      {OPTIONS.map(({ value: v, title, text, Icon }) => {
        const selected = v === value;
        return (
          <Pressable
            key={v}
            accessibilityRole="radio"
            accessibilityLabel={`${title}. ${text}`}
            accessibilityState={{ selected, checked: selected }}
            haptic="selection"
            onPress={() => onChange(v)}
            style={{
              flexDirection: 'row',
              gap: 12,
              padding: 14,
              minHeight: 64,
              alignItems: 'center',
              borderRadius: radius.xl,
              borderWidth: selected ? 2 : 1.5,
              borderColor: selected ? colors.primary : colors.borderStrong,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
            }}>
            <View
              style={{ width: 44, height: 44, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: v === 'USER' ? colors.actionSoft : colors.accentSoft }}>
              <Icon size={22} color={colors[v === 'USER' ? 'textOnActionSoft' : 'textOnAccentSoft']} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="subheading">{title}</Text>
              <Text variant="caption" color="textMuted">
                {text}
              </Text>
            </View>
            {selected ? <Check size={20} color={colors.primary} strokeWidth={3} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

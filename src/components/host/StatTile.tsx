import React from 'react';
import { View } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorToken } from '../../theme';
import { Pressable, Text } from '../ui';

export interface StatTileProps {
  label: string;
  value: string;
  caption?: string;
  icon: LucideIcon;
  tone?: 'primary' | 'action' | 'accent';
  onPress?: () => void;
  accessibilityLabel?: string;
}

const TONE: Record<NonNullable<StatTileProps['tone']>, { bg: ColorToken; fg: ColorToken }> = {
  primary: { bg: 'primarySoft', fg: 'textOnPrimarySoft' },
  action: { bg: 'actionSoft', fg: 'textOnActionSoft' },
  accent: { bg: 'accentSoft', fg: 'textOnAccentSoft' },
};

/** Number tile for the dashboard (arrivals, pending, earnings). Pressable when `onPress` is set. */
export function StatTile({ label, value, caption, icon: Icon, tone = 'primary', onPress, accessibilityLabel }: StatTileProps) {
  const { colors, radius, shadows } = useTheme();
  const t = TONE[tone];
  const body = (
    <>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors[t.bg], alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={20} color={colors[t.fg]} />
      </View>
      <Text variant="title" style={{ marginTop: 8 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7}>
        {value}
      </Text>
      <Text variant="label" color="textMuted" numberOfLines={1}>
        {label}
      </Text>
      {caption ? (
        <Text variant="caption" color="textSubtle" numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </>
  );
  const style = { flex: 1, minWidth: 140, backgroundColor: colors.surface, borderRadius: radius.xl, padding: 14, ...shadows.card };
  const label2 = accessibilityLabel ?? `${label}: ${value}${caption ? `, ${caption}` : ''}`;
  return onPress ? (
    <Pressable onPress={onPress} accessibilityLabel={label2} style={style}>
      {body}
    </Pressable>
  ) : (
    <View accessible accessibilityLabel={label2} style={style}>
      {body}
    </View>
  );
}

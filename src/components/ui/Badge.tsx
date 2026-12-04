import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import {
  Ban,
  Check,
  CircleCheck,
  Clock,
  Hourglass,
  RotateCcw,
  X,
  type LucideIcon,
} from 'lucide-react-native';
import { bookingStatusLabel, bookingStatusTone, type Tone } from '../../lib/status';
import { useTheme, type ColorToken } from '../../theme';
import type { BookingStatus } from '../../types';
import { Text } from './Text';

const TONE_COLORS: Record<Tone, { bg: ColorToken; fg: ColorToken }> = {
  neutral: { bg: 'surfaceSunken', fg: 'textMuted' },
  info: { bg: 'infoSoft', fg: 'textOnInfoSoft' },
  success: { bg: 'successSoft', fg: 'textOnSuccessSoft' },
  warning: { bg: 'warningSoft', fg: 'textOnWarningSoft' },
  danger: { bg: 'dangerSoft', fg: 'textOnDangerSoft' },
  accent: { bg: 'accentSoft', fg: 'textOnAccentSoft' },
  action: { bg: 'actionSoft', fg: 'textOnActionSoft' },
};

export interface BadgeProps {
  label: string;
  tone?: Tone;
  icon?: LucideIcon;
  /** Smaller pill for dense rows. */
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/** Small tinted pill. Add an `icon` when the tone carries meaning: never rely on colour alone. */
export function Badge({ label, tone = 'neutral', icon: Icon, size = 'md', style }: BadgeProps) {
  const { colors, radius } = useTheme();
  const t = TONE_COLORS[tone];
  return (
    <View
      accessible
      accessibilityLabel={label}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          alignSelf: 'flex-start',
          gap: 4,
          paddingHorizontal: size === 'sm' ? 8 : 10,
          paddingVertical: size === 'sm' ? 2 : 4,
          borderRadius: radius.full,
          backgroundColor: colors[t.bg],
        },
        style,
      ]}>
      {Icon ? <Icon size={size === 'sm' ? 12 : 14} color={colors[t.fg]} strokeWidth={2.5} /> : null}
      <Text variant={size === 'sm' ? 'caption' : 'label'} color={t.fg} weight="bold" maxScale={1.2}>
        {label}
      </Text>
    </View>
  );
}

const STATUS_ICON: Record<BookingStatus, LucideIcon> = {
  PENDING: Hourglass,
  CONFIRMED: CircleCheck,
  IN_PROGRESS: Clock,
  COMPLETED: Check,
  CANCELLED: X,
  REFUNDED: RotateCcw,
  REJECTED: Ban,
};

export interface StatusPillProps {
  status: BookingStatus;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

/** Booking status as icon + word + tone (status is never colour alone). */
export function StatusPill({ status, size = 'md', style }: StatusPillProps) {
  return (
    <Badge
      label={bookingStatusLabel(status)}
      tone={bookingStatusTone(status)}
      icon={STATUS_ICON[status]}
      size={size}
      style={style}
    />
  );
}

export interface CountBadgeProps {
  count: number;
  style?: StyleProp<ViewStyle>;
}

/** Numeric dot for tabs and list rows. Renders nothing for 0. */
export function CountBadge({ count, style }: CountBadgeProps) {
  const { colors } = useTheme();
  if (count <= 0) return null;
  const text = count > 99 ? '99+' : String(count);
  return (
    <View
      accessible
      accessibilityLabel={`${count} unread`}
      style={[
        {
          minWidth: 20,
          height: 20,
          paddingHorizontal: 6,
          borderRadius: 10,
          backgroundColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
        },
        style,
      ]}>
      <Text variant="caption" color="textOnAccent" weight="bold" maxScale={1.1} style={{ lineHeight: 14, fontSize: 11 }}>
        {text}
      </Text>
    </View>
  );
}

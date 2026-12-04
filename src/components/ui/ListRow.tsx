import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { useTheme, type ColorToken } from '../../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  /** Leading icon in a soft circle. */
  icon?: LucideIcon;
  iconColor?: ColorToken;
  /** Custom leading element (Avatar, thumbnail). Replaces `icon`. */
  leading?: React.ReactNode;
  /** Trailing element (Badge, value text, Switch). */
  trailing?: React.ReactNode;
  /** Shows a chevron and makes the row pressable. */
  onPress?: () => void;
  /** Spoken label; defaults to "title, subtitle". */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  destructive?: boolean;
  /** Hide the chevron on a pressable row. */
  noChevron?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Settings / account / inbox row. Min height meets the touch target. */
export function ListRow({
  title,
  subtitle,
  icon: Icon,
  iconColor,
  leading,
  trailing,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  destructive,
  noChevron,
  style,
}: ListRowProps) {
  const { colors, minTouch } = useTheme();
  const titleColor: ColorToken = destructive ? 'danger' : 'text';
  const content = (
    <>
      {leading ??
        (Icon ? (
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: destructive ? colors.dangerSoft : colors.primarySoft,
            }}>
            <Icon size={20} color={colors[iconColor ?? (destructive ? 'danger' : 'primary')]} />
          </View>
        ) : null)}
      <View style={{ flex: 1 }}>
        <Text variant="body" color={titleColor} weight="medium" numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text variant="caption" color="textMuted" numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
      {onPress && !noChevron ? <ChevronRight size={20} color={colors.textSubtle} /> : null}
    </>
  );
  const rowStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: Math.max(56, minTouch),
    paddingHorizontal: 16,
    paddingVertical: 10,
  };
  if (!onPress) {
    return (
      <View accessible accessibilityLabel={accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)} style={[rowStyle, style]}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? (subtitle ? `${title}, ${subtitle}` : title)}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={[rowStyle, style]}>
      {content}
    </Pressable>
  );
}

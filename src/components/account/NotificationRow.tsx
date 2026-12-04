import React from 'react';
import { View } from 'react-native';
import { Bell, CalendarCheck, CalendarX, CreditCard, MessageSquareReply, Star, type LucideIcon } from 'lucide-react-native';
import { timeAgo } from '../../lib/dates';
import { useTheme } from '../../theme';
import type { AppNotification } from '../../types';
import { Pressable, Text } from '../ui';

const ICONS: Record<string, LucideIcon> = {
  BOOKING_CREATED: CalendarCheck,
  BOOKING_CONFIRMED: CalendarCheck,
  BOOKING_COMPLETED: CalendarCheck,
  BOOKING_CANCELLED: CalendarX,
  BOOKING_REJECTED: CalendarX,
  PAYMENT_RECEIVED: CreditCard,
  REVIEW_REQUEST: Star,
  REVIEW_REPLY: MessageSquareReply,
};

export function NotificationRow({ item, onPress }: { item: AppNotification; onPress: () => void }) {
  const { colors } = useTheme();
  const Icon = ICONS[item.type] ?? Bell;
  const when = timeAgo(item.createdAt);
  return (
    <Pressable
      accessibilityLabel={`${item.isRead ? '' : 'Unread. '}${item.title}. ${item.message}. ${when}`}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        gap: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: item.isRead ? 'transparent' : colors.primarySoft,
      }}>
      <View style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: item.isRead ? colors.surfaceSunken : colors.surface }}>
        <Icon size={20} color={item.isRead ? colors.textMuted : colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text variant="body" weight={item.isRead ? 'semibold' : 'extrabold'} style={{ flex: 1 }} numberOfLines={2}>
            {item.title}
          </Text>
          {!item.isRead ? <View accessibilityElementsHidden style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent }} /> : null}
        </View>
        <Text variant="bodySmall" color="textMuted" numberOfLines={3}>
          {item.message}
        </Text>
        <Text variant="caption" color="textSubtle">
          {when}
        </Text>
      </View>
    </Pressable>
  );
}

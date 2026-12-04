import React from 'react';
import { View } from 'react-native';
import { timeAgo } from '../../lib/dates';
import { useTheme } from '../../theme';
import type { Chat } from '../../types';
import { ServiceImage } from '../service/ServiceImage';
import { Avatar, Pressable, Text } from '../ui';
import { chatCounterpart, isUnread, lastMessagePreview, type Side } from './chatModel';

export function ChatRow({ chat, side, onPress }: { chat: Chat; side: Side; onPress: () => void }) {
  const { colors } = useTheme();
  const who = chatCounterpart(chat, side);
  const unread = isUnread(chat, side);
  const preview = lastMessagePreview(chat.lastMessage, side);
  const when = timeAgo(chat.lastMessage?.createdAt ?? chat.updatedAt);
  const listing = chat.booking?.service?.title;
  return (
    <Pressable
      accessibilityLabel={`${who.name}${listing ? `, ${listing}` : ''}. ${unread ? 'Unread. ' : ''}${preview}. ${when}`}
      accessibilityHint="Opens the conversation"
      onPress={onPress}
      style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 76, alignItems: 'center' }}>
      <View>
        <Avatar name={who.name} uri={who.logo} size={52} />
        {chat.booking?.service?.thumbnail ? (
          <ServiceImage uri={chat.booking.service.thumbnail} style={{ position: 'absolute', right: -4, bottom: -4, width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: colors.background }} />
        ) : null}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <Text variant="body" weight={unread ? 'extrabold' : 'semibold'} numberOfLines={1} style={{ flex: 1 }}>
            {who.name}
          </Text>
          <Text variant="caption" color={unread ? 'primary' : 'textSubtle'} weight={unread ? 'bold' : 'regular'}>
            {when}
          </Text>
        </View>
        {listing ? (
          <Text variant="caption" color="textSubtle" numberOfLines={1}>
            {listing}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text variant="bodySmall" color={unread ? 'text' : 'textMuted'} weight={unread ? 'semibold' : 'regular'} numberOfLines={1} style={{ flex: 1 }}>
            {preview}
          </Text>
          {unread ? <View accessibilityElementsHidden style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent }} /> : null}
        </View>
      </View>
    </Pressable>
  );
}

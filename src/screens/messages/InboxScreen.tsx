import React, { useCallback, useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MessageCircle } from 'lucide-react-native';
import * as chatApi from '../../api/chat.api';
import { ChatRow } from '../../components/messages/ChatRow';
import { chatCounterpart, sortChats, type Side } from '../../components/messages/chatModel';
import { Divider, EmptyState, ErrorState, Screen, Skeleton, Text } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useBadges } from '../../context/BadgeContext';
import { useApi } from '../../hooks/useApi';
import type { RootStackParamList } from '../../navigation/types';
import type { Chat } from '../../types';

const POLL_MS = 15000;
const Separator = () => <Divider inset={80} />;

/** Used by both the guest `Messages` tab and the host `HostMessages` tab. Hosts always read the agency inbox. */
export function InboxScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated, isHost } = useAuth();
  const { refreshBadges } = useBadges();
  const side: Side = isHost ? 'AGENCY' : 'USER';
  const { data, loading, error, refetch, refresh, refreshing, setData } = useApi<Chat[]>(
    () => (isHost ? chatApi.getAgencyChats() : chatApi.getMyChats()),
    [isHost],
    { enabled: isAuthenticated },
  );
  const chats = useMemo(() => sortChats(data ?? []), [data]);

  // Keep the list fresh while this tab is showing: quiet poll, plus a refresh when returning from a thread.
  useFocusEffect(
    useCallback(() => {
      if (!isAuthenticated) return;
      const poll = async () => {
        try {
          const next = await (isHost ? chatApi.getAgencyChats() : chatApi.getMyChats());
          setData(next);
        } catch {
          // keep what is on screen
        }
      };
      poll();
      refreshBadges();
      const t = setInterval(poll, POLL_MS);
      return () => clearInterval(t);
    }, [isAuthenticated, isHost, setData, refreshBadges]),
  );

  const open = (c: Chat) => {
    const who = chatCounterpart(c, side);
    navigation.navigate('Thread', { chatId: c.id, bookingId: c.bookingId, title: who.name });
  };

  const title = (
    <Text variant="title" accessibilityRole="header" style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 }}>
      Messages
    </Text>
  );

  if (!isAuthenticated) {
    return (
      <Screen scroll topPadding={8}>
        <Text variant="title" accessibilityRole="header">
          Messages
        </Text>
        <EmptyState
          icon={MessageCircle}
          title="Sign in to message hosts"
          message="Once you have a booking request, you can chat with the host here."
          actionLabel="Sign in or create account"
          onAction={() => navigation.navigate('Welcome')}
        />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['top', 'left', 'right']}>
      {title}
      {loading ? (
        <View style={{ gap: 16, padding: 16 }}>
          {[0, 1, 2, 3].map(i => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              <Skeleton width={52} height={52} radius={26} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton height={16} width="50%" />
                <Skeleton height={14} />
              </View>
            </View>
          ))}
        </View>
      ) : error && chats.length === 0 ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <FlatList
          data={chats}
          keyExtractor={c => String(c.id)}
          renderItem={({ item }) => <ChatRow chat={item} side={side} onPress={() => open(item)} />}
          ItemSeparatorComponent={Separator}
          refreshing={refreshing}
          onRefresh={refresh}
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}
          ListEmptyComponent={
            <EmptyState
              icon={MessageCircle}
              title="No conversations yet"
              message={isHost ? 'When a guest sends a booking request you can chat with them here.' : 'After you request a stay, message the host from your booking.'}
              actionLabel={isHost ? undefined : 'See my trips'}
              onAction={isHost ? undefined : () => navigation.navigate('Tabs', { screen: 'Trips' })}
            />
          }
        />
      )}
    </Screen>
  );
}

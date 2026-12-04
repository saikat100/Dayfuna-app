import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, KeyboardAvoidingView, Platform, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FileText, MessageCircle } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as chatApi from '../../api/chat.api';
import { toApiError } from '../../api/errors';
import { Composer } from '../../components/messages/Composer';
import { MessageBubble } from '../../components/messages/MessageBubble';
import { buildThreadItems, mergeServerPage, type ThreadItem, type ThreadMessage } from '../../components/messages/threadModel';
import { EmptyState, ErrorState, IconButton, Skeleton, Text, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useBadges } from '../../context/BadgeContext';
import { useResponsive } from '../../hooks/useBreakpoint';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { ApiError } from '../../api/errors';

const POLL_MS = 4000;
const PAGE = 30;

/**
 * Conversation. Newest message at the bottom (inverted list), polls every few
 * seconds while focused, sends optimistically, marks the thread read.
 */
export function ThreadScreen({ navigation, route }: RootStackScreenProps<'Thread'>) {
  const { chatId: paramChatId, bookingId, title } = route.params;
  const { isHost } = useAuth();
  const { colors, radius } = useTheme();
  const { contentWidth, isTablet } = useResponsive();
  const { refreshBadges } = useBadges();
  const toast = useToast();
  const side = isHost ? 'AGENCY' : 'USER';

  const [chatId, setChatId] = useState<number | undefined>(paramChatId);
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [draft, setDraft] = useState('');
  const tempId = useRef(-1);
  const markedUpTo = useRef(0);
  const listRef = useRef<FlatList<ThreadItem>>(null);

  useEffect(() => {
    navigation.setOptions({
      title: title ?? 'Conversation',
      headerRight: bookingId
        ? () => (
            <IconButton
              icon={FileText}
              accessibilityLabel="View booking"
              onPress={() => navigation.navigate(isHost ? 'HostBookingDetail' : 'BookingDetail', { bookingId })}
            />
          )
        : undefined,
    });
  }, [navigation, title, bookingId, isHost]);

  // Resolve the chat id from the booking when we arrive without one.
  useEffect(() => {
    if (chatId || !bookingId) return;
    let alive = true;
    chatApi
      .getOrCreateChat(bookingId)
      .then(c => alive && setChatId(c.id))
      .catch(e => {
        if (alive) {
          setError(toApiError(e));
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [chatId, bookingId]);

  const markRead = useCallback(
    async (newest: ThreadMessage[]) => {
      if (!chatId) return;
      const incoming = newest.find(m => m.senderType !== side && !m.isRead && !m.localState);
      if (!incoming || incoming.id <= markedUpTo.current) return;
      markedUpTo.current = incoming.id;
      try {
        await chatApi.markChatRead(chatId);
        refreshBadges();
      } catch {
        markedUpTo.current = 0;
      }
    },
    [chatId, side, refreshBadges],
  );

  const load = useCallback(
    async (mode: 'initial' | 'poll') => {
      if (!chatId) return;
      try {
        const res = await chatApi.getChatMessages(chatId, { page: 1, limit: PAGE });
        setMessages(prev => (mode === 'initial' ? res.data : mergeServerPage(prev, res.data)));
        if (mode === 'initial') {
          setPage(res.meta.page || 1);
          setTotalPages(res.meta.totalPages || 1);
        }
        setError(null);
        markRead(res.data);
      } catch (e) {
        if (mode === 'initial') setError(toApiError(e));
      } finally {
        if (mode === 'initial') setLoading(false);
      }
    },
    [chatId, markRead],
  );

  useEffect(() => {
    if (chatId) {
      setLoading(true);
      load('initial');
    }
  }, [chatId, load]);

  // Poll while this screen is focused and the app is in the foreground.
  useFocusEffect(
    useCallback(() => {
      if (!chatId) return;
      let timer: ReturnType<typeof setInterval> | null = null;
      const start = () => {
        if (!timer) timer = setInterval(() => load('poll'), POLL_MS);
      };
      const stop = () => {
        if (timer) clearInterval(timer);
        timer = null;
      };
      start();
      const sub = AppState.addEventListener('change', s => {
        if (s === 'active') {
          load('poll');
          start();
        } else {
          stop();
        }
      });
      return () => {
        stop();
        sub.remove();
        refreshBadges();
      };
    }, [chatId, load, refreshBadges]),
  );

  const loadOlder = async () => {
    if (!chatId || loadingMore || page >= totalPages) return;
    setLoadingMore(true);
    try {
      const res = await chatApi.getChatMessages(chatId, { page: page + 1, limit: PAGE });
      setMessages(prev => {
        const known = new Set(prev.map(m => m.id));
        return [...prev, ...res.data.filter(m => !known.has(m.id))];
      });
      setPage(res.meta.page || page + 1);
      setTotalPages(res.meta.totalPages || totalPages);
    } catch (e) {
      toast.error(toApiError(e).message);
    } finally {
      setLoadingMore(false);
    }
  };

  const deliver = useCallback(
    async (local: ThreadMessage) => {
      if (!chatId) return;
      setMessages(prev => prev.map(m => (m.id === local.id ? { ...m, localState: 'sending' } : m)));
      try {
        const sent = await chatApi.sendChatMessage(chatId, local.content ?? '');
        setMessages(prev => {
          const withoutLocal = prev.filter(m => m.id !== local.id);
          return withoutLocal.some(m => m.id === sent.id) ? withoutLocal : [{ ...sent, senderType: side }, ...withoutLocal];
        });
      } catch {
        setMessages(prev => prev.map(m => (m.id === local.id ? { ...m, localState: 'failed' } : m)));
      }
    },
    [chatId, side],
  );

  const send = () => {
    const text = draft.trim();
    if (!text || !chatId) return;
    setDraft('');
    const local: ThreadMessage = {
      id: tempId.current--,
      senderType: side,
      content: text,
      isRead: false,
      createdAt: new Date().toISOString(),
      localState: 'sending',
    };
    setMessages(prev => [local, ...prev]);
    deliver(local);
  };

  const items = useMemo(() => buildThreadItems(messages, side), [messages, side]);
  // "Read" goes under the newest of my messages once the other side has seen it.
  const newestMineId = useMemo(() => messages.find(m => m.senderType === side && !m.localState)?.id, [messages, side]);

  let content: React.ReactElement;
  if (loading) {
    content = (
      <View style={{ flex: 1, padding: 16, gap: 12, justifyContent: 'flex-end' }}>
        <Skeleton width="60%" height={44} radius={18} />
        <Skeleton width="45%" height={44} radius={18} style={{ alignSelf: 'flex-end' }} />
        <Skeleton width="70%" height={64} radius={18} />
      </View>
    );
  } else if (error && messages.length === 0) {
    content = <ErrorState error={error} onRetry={() => (chatId ? (setLoading(true), load('initial')) : navigation.goBack())} />;
  } else if (messages.length === 0) {
    content = (
      <EmptyState icon={MessageCircle} title="Start the conversation" message={isHost ? 'Say hello to your guest.' : 'Ask the host about arrival, keys or anything about the stay.'} />
    );
  } else {
    content = (
      <FlatList
        ref={listRef}
        inverted
        data={items}
        keyExtractor={i => i.key}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        onEndReached={loadOlder}
        onEndReachedThreshold={0.3}
        contentContainerStyle={{ paddingVertical: 12, width: '100%', maxWidth: isTablet ? contentWidth : undefined, alignSelf: 'center' }}
        ListFooterComponent={<>{loadingMore ? <ActivityIndicator color={colors.primary} style={{ margin: 12 }} /> : null}</>}
        renderItem={({ item }) =>
          item.kind === 'day' ? (
            <View style={{ alignItems: 'center', marginVertical: 12 }}>
              <View style={{ paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full, backgroundColor: colors.surfaceSunken }}>
                <Text variant="caption" color="textMuted" weight="semibold">
                  {item.label}
                </Text>
              </View>
            </View>
          ) : (
            <MessageBubble
              message={item.message}
              mine={item.mine}
              startsGroup={item.startsGroup}
              endsGroup={item.endsGroup}
              showRead={item.message.id === newestMineId}
              onRetry={() => deliver(item.message)}
            />
          )
        }
      />
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={{ flex: 1 }}>{content}</View>
        {chatId ? <Composer value={draft} onChangeText={setDraft} onSend={send} /> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

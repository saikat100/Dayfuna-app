import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, KeyboardAvoidingView, Platform, StatusBar, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ban, FileText, Flag, LifeBuoy, MessageCircle, MoreHorizontal, ShieldAlert, UserX } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as chatApi from '../../api/chat.api';
import * as userApi from '../../api/user.api';
import { toApiError } from '../../api/errors';
import { Composer } from '../../components/messages/Composer';
import { ActionMenu, type MenuAction } from '../../components/moderation/ActionMenu';
import { ReportSheet, type ReportTarget } from '../../components/moderation/ReportSheet';
import { MessageBubble } from '../../components/messages/MessageBubble';
import { buildThreadItems, findCounterpart, mergeServerPage, type ThreadItem, type ThreadMessage } from '../../components/messages/threadModel';
import { Button, EmptyState, ErrorState, IconButton, Skeleton, Text, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useBadges } from '../../context/BadgeContext';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useBlockUser } from '../../hooks/useBlockUser';
import { chatBlockBanner, chatBlockFromError, type ChatBlockState } from '../../lib/moderation';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { ApiError } from '../../api/errors';

function ThreadHeaderActions({ onViewBooking, onMenu }: { onViewBooking?: () => void; onMenu: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {onViewBooking ? <IconButton icon={FileText} accessibilityLabel="View booking" onPress={onViewBooking} /> : null}
      <IconButton icon={MoreHorizontal} accessibilityLabel="Conversation options" accessibilityHint="Report or block this user" onPress={onMenu} />
    </View>
  );
}

const POLL_MS = 4000;
const PAGE = 30;

/**
 * Conversation. Newest message at the bottom (inverted list), polls every few
 * seconds while focused, sends optimistically, marks the thread read.
 */
export function ThreadScreen({ navigation, route }: RootStackScreenProps<'Thread'>) {
  const { chatId: paramChatId, bookingId, title } = route.params;
  const { isHost } = useAuth();
  const { colors, radius, isDark } = useTheme();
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
  const [blockState, setBlockState] = useState<ChatBlockState>('none');
  const [menu, setMenu] = useState<null | { message?: ThreadMessage }>(null);
  const [reporting, setReporting] = useState<ReportTarget | null>(null);
  const [unblocking, setUnblocking] = useState(false);
  const blockUser = useBlockUser();
  const tempId = useRef(-1);
  const markedUpTo = useRef(0);
  const listRef = useRef<FlatList<ThreadItem>>(null);

  const other = useMemo(() => findCounterpart(messages, side), [messages, side]);
  // Remember the other person: once blocked their messages stop coming back, so the id would be lost.
  const otherRef = useRef<{ id: number; name: string } | null>(null);
  if (other) otherRef.current = other;
  const otherName = otherRef.current?.name || title || undefined;

  useEffect(() => {
    navigation.setOptions({
      title: title ?? 'Conversation',
      // React Navigation takes a render function here; the component itself lives outside this screen.
      // eslint-disable-next-line react/no-unstable-nested-components
      headerRight: () =>
        React.createElement(ThreadHeaderActions, {
          onViewBooking: bookingId ? () => navigation.navigate(isHost ? 'HostBookingDetail' : 'BookingDetail', { bookingId }) : undefined,
          onMenu: () => setMenu({}),
        }),
    });
  }, [navigation, title, bookingId, isHost]);

  // If we already blocked them (their messages are hidden from us), say so before the first failed send.
  useEffect(() => {
    const id = otherRef.current?.id;
    if (!id || blockState !== 'none') return;
    let alive = true;
    userApi
      .getBlockedUsers()
      .then(list => alive && list.some(u => u.id === id) && setBlockState('blockedByMe'))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [other?.id]); // eslint-disable-line react-hooks/exhaustive-deps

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
      } catch (e) {
        const blocked = chatBlockFromError(e);
        if (blocked !== 'none') {
          // Not a delivery problem: the conversation is closed. Drop the bubble, keep the words.
          setBlockState(blocked);
          setMessages(prev => prev.filter(m => m.id !== local.id));
          setDraft(d => d || local.content || '');
          return;
        }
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

  const reportUser = () => {
    const o = otherRef.current;
    if (o) setReporting({ type: 'USER', id: o.id, label: o.name || 'this user' });
  };
  const block = async () => {
    const o = otherRef.current;
    if (o && (await blockUser(o.id, o.name))) setBlockState('blockedByMe');
  };
  const unblock = async () => {
    const o = otherRef.current;
    if (!o) {
      navigation.navigate('BlockedUsers');
      return;
    }
    setUnblocking(true);
    try {
      await userApi.unblockUser(o.id);
      setBlockState('none');
      toast.success(`Unblocked ${o.name || 'this user'}.`);
    } catch (e) {
      toast.error(toApiError(e).message);
    } finally {
      setUnblocking(false);
    }
  };

  const menuActions: MenuAction[] = [
    ...(menu?.message?.id && menu.message.id > 0
      ? [{ key: 'msg', label: 'Report this message', icon: Flag, hint: 'Sends it to the Dayfuna team', onPress: () => setReporting({ type: 'MESSAGE', id: menu.message?.id as number, label: 'this message' }) }]
      : []),
    ...(otherRef.current
      ? [
          { key: 'user', label: `Report ${otherName ?? 'user'}`, icon: ShieldAlert, onPress: reportUser },
          ...(blockState === 'blockedByMe'
            ? []
            : [{ key: 'block', label: `Block ${otherName ?? 'user'}`, icon: UserX, destructive: true, onPress: block }]),
        ]
      : []),
  ];

  if (menuActions.length === 0) {
    menuActions.push({ key: 'support', label: 'Help and support', icon: LifeBuoy, hint: 'Report a problem to the Dayfuna team', onPress: () => navigation.navigate('LegalPage', { page: 'support' }) });
  }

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
              onReport={item.mine || item.message.localState ? undefined : () => setMenu({ message: item.message })}
            />
          )
        }
      />
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <View style={{ flex: 1 }}>{content}</View>
        {blockState !== 'none' ? (
          <View
            accessibilityRole="alert"
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.warningSoft, borderTopWidth: 1, borderTopColor: colors.border }}>
            <Ban size={20} color={colors.textOnWarningSoft} />
            <Text variant="bodySmall" color="textOnWarningSoft" style={{ flex: 1 }}>
              {chatBlockBanner(blockState, otherName)}
            </Text>
            {blockState === 'blockedByMe' ? <Button title="Unblock" size="sm" variant="secondary" loading={unblocking} onPress={unblock} /> : null}
          </View>
        ) : null}
        {chatId ? <Composer value={draft} onChangeText={setDraft} onSend={send} disabled={blockState !== 'none'} placeholder={blockState !== 'none' ? 'Messaging is turned off' : undefined} /> : null}
        <ActionMenu visible={!!menu} onClose={() => setMenu(null)} title="Options" actions={menuActions} />
        <ReportSheet target={reporting} onClose={() => setReporting(null)} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

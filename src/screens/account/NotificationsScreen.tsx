import type { Edge } from 'react-native-safe-area-context';
import React from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { BellOff, CheckCheck } from 'lucide-react-native';
import * as notificationApi from '../../api/notification.api';
import { NotificationRow } from '../../components/account/NotificationRow';
import { notificationTarget } from '../../components/account/notificationTarget';
import { Button, Divider, EmptyState, ErrorState, Screen, Skeleton, Text, useToast } from '../../components/ui';
import { useAppMode } from '../../context/AppModeContext';
import { useAuth } from '../../context/AuthContext';
import { useBadges } from '../../context/BadgeContext';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import type { RootStackScreenProps } from '../../navigation/types';
import { errorMessage } from '../../api/errors';
import { useTheme } from '../../theme';
import type { AppNotification } from '../../types';

const Separator = () => <Divider />;

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function NotificationsScreen({ navigation }: RootStackScreenProps<'Notifications'>) {
  const { isAuthenticated } = useAuth();
  const { mode } = useAppMode();
  const { colors } = useTheme();
  const { refreshBadges } = useBadges();
  const toast = useToast();
  const list = usePaginatedList<AppNotification>(page => notificationApi.getNotifications({ page, limit: 20 }), [], { enabled: isAuthenticated });
  const { items, setItems } = list;
  const unread = items.filter(n => !n.isRead).length;

  const markAll = async () => {
    const before = items;
    setItems(prev => prev.map(n => ({ ...n, isRead: true })));
    try {
      await notificationApi.markAllNotificationsRead();
      refreshBadges();
    } catch (e) {
      setItems(before);
      toast.error(errorMessage(e));
    }
  };

  const open = async (n: AppNotification) => {
    if (!n.isRead) {
      setItems(prev => prev.map(x => (x.id === n.id ? { ...x, isRead: true } : x)));
      notificationApi.markNotificationRead(n.id).then(refreshBadges, () => {});
    }
    const target = notificationTarget(n, mode === 'host');
    if (target) (navigation.navigate as (name: string, params: object) => void)(target.name as string, target.params);
  };

  if (list.loading) {
    return (
      <Screen>
        <View style={{ gap: 14, paddingTop: 12 }}>
          {[0, 1, 2, 3, 4].map(i => (
            <Skeleton key={i} height={72} radius={12} />
          ))}
        </View>
      </Screen>
    );
  }
  if (list.error && items.length === 0) {
    return (
      <Screen>
        <ErrorState error={list.error} onRetry={list.reload} />
      </Screen>
    );
  }
  return (
    <Screen edges={PUSHED_EDGES} padded={false}>
      <FlatList
        data={items}
        keyExtractor={n => String(n.id)}
        renderItem={({ item }) => <NotificationRow item={item} onPress={() => open(item)} />}
        ItemSeparatorComponent={Separator}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.4}
        refreshing={list.refreshing}
        onRefresh={list.refresh}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        ListHeaderComponent={
          unread > 0 ? (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingLeft: 16, paddingVertical: 4 }}>
              <Text variant="label" color="textMuted">
                {unread} unread
              </Text>
              <Button title="Mark all as read" variant="ghost" size="sm" icon={CheckCheck} onPress={markAll} />
            </View>
          ) : (
            <></>
          )
        }
        ListFooterComponent={<>{list.loadingMore ? <ActivityIndicator color={colors.primary} style={{ margin: 16 }} /> : null}</>}
        ListEmptyComponent={<EmptyState icon={BellOff} title="No notifications" message="Booking updates, messages and review requests will show up here." />}
      />
    </Screen>
  );
}

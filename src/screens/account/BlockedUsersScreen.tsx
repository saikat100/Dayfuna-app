import type { Edge } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ShieldCheck, UserX } from 'lucide-react-native';
import * as userApi from '../../api/user.api';
import { errorMessage } from '../../api/errors';
import { Avatar, Button, Card, EmptyState, ErrorState, Screen, Skeleton, Text, useConfirm, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { formatDay } from '../../lib/dates';
import type { RootStackParamList } from '../../navigation/types';
import type { BlockedUser } from '../../types';

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

/** People the signed-in user blocked, with a confirmed unblock. Reached from Settings and `dayfuna://settings/blocked`. */
export function BlockedUsersScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuth();
  const confirm = useConfirm();
  const toast = useToast();
  const { data, loading, error, refetch, refresh, refreshing, setData } = useApi<BlockedUser[]>(() => userApi.getBlockedUsers(), [], {
    enabled: isAuthenticated,
  });
  const [busyId, setBusyId] = useState<number | null>(null);

  if (!isAuthenticated) {
    return (
      <Screen edges={PUSHED_EDGES}>
        <EmptyState icon={UserX} title="Sign in to manage blocked users" message="Blocked users belong to your account." actionLabel="Sign in" onAction={() => navigation.navigate('Login')} />
      </Screen>
    );
  }

  const unblock = async (u: BlockedUser) => {
    const ok = await confirm({
      title: `Unblock ${u.name}?`,
      message: 'They will be able to message you again about shared bookings.',
      confirmLabel: 'Unblock',
      cancelLabel: 'Keep blocked',
    });
    if (!ok) return;
    setBusyId(u.id);
    try {
      await userApi.unblockUser(u.id);
      setData(prev => (prev ?? []).filter(x => x.id !== u.id));
      toast.success(`Unblocked ${u.name}.`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <Screen edges={PUSHED_EDGES} topPadding={12}>
        <View style={{ gap: 16 }} accessibilityRole="progressbar" accessibilityLabel="Loading blocked users">
          {[0, 1, 2].map(i => (
            <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Skeleton width={44} height={44} radius={22} />
              <Skeleton height={16} width="50%" />
            </View>
          ))}
        </View>
      </Screen>
    );
  }
  if (error && !data) {
    return (
      <Screen edges={PUSHED_EDGES}>
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const users = data ?? [];
  return (
    <Screen edges={PUSHED_EDGES} topPadding={12}>
      <FlatList
        data={users}
        keyExtractor={u => String(u.id)}
        refreshing={refreshing}
        onRefresh={refresh}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 32, gap: 12 }}
        ListHeaderComponent={
          users.length > 0 ? (
            <Text variant="bodySmall" color="textMuted" style={{ marginBottom: 4 }}>
              Blocked people cannot message you, and you will not see their messages. Bookings are not affected.
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon={ShieldCheck}
            title="You have not blocked anyone"
            message="If someone bothers you in a conversation, open the menu in the chat to report or block them. They will show up here."
          />
        }
        renderItem={({ item }) => (
          <Card padding={0}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}>
              <Avatar name={item.name} uri={item.avatar} size={44} />
              <View style={{ flex: 1 }}>
                <Text variant="body" weight="semibold" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text variant="caption" color="textMuted">
                  Blocked {formatDay(item.blockedAt)}
                </Text>
              </View>
              <Button title="Unblock" size="sm" variant="secondary" loading={busyId === item.id} accessibilityLabel={`Unblock ${item.name}`} onPress={() => unblock(item)} />
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

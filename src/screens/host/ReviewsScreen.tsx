import type { Edge } from 'react-native-safe-area-context';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { MessageSquareReply, Star } from 'lucide-react-native';
import { reviewApi, serviceApi } from '../../api';
import { errorMessage } from '../../api/client';
import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  Chip,
  EmptyState,
  ErrorState,
  RatingStars,
  Screen,
  Skeleton,
  Text,
  TextArea,
  useToast,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { useHostAgency } from '../../hooks/useHostAgency';
import { useResponsive } from '../../hooks/useBreakpoint';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { formatDay, timeAgo } from '../../lib/dates';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { Review } from '../../types';

const MAX_REPLY = 1000;

const STACK_EDGES: Edge[] = ['left', 'right', 'bottom'];

/** Reviews of the host's stays with a rating summary and a reply sheet. */
export function ReviewsScreen(_props: RootStackScreenProps<'HostReviews'>) {
  const { user } = useAuth();
  const { colors, radius } = useTheme();
  const toast = useToast();
  const { columns } = useResponsive();
  const { agencyId } = useHostAgency();
  const list = usePaginatedList(p => reviewApi.getAgencyReviews(agencyId as number, { page: p, limit: 15 }), [agencyId], { enabled: !!agencyId });
  const titles = useApi(async () => {
    const res = await serviceApi.getMyServices(agencyId as number, { limit: 100 });
    return Object.fromEntries(res.data.map(s => [s.id, s.title])) as Record<number, string>;
  }, [agencyId], { enabled: !!agencyId });

  const [onlyUnanswered, setOnlyUnanswered] = useState(false);
  const [target, setTarget] = useState<Review | null>(null);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const items = useMemo(() => (onlyUnanswered ? list.items.filter(r => !r.reply) : list.items), [list.items, onlyUnanswered]);
  const average = user?.agency?.rating ?? 0;

  const open = (r: Review) => {
    setTarget(r);
    setText(r.reply ?? '');
    setErr(null);
  };

  const send = async () => {
    if (!target) return;
    const reply = text.trim();
    if (!reply) {
      setErr('Write a reply first.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const updated = await reviewApi.replyToReview(target.id, reply);
      list.setItems(prev => prev.map(r => (r.id === target.id ? { ...r, reply: updated.reply ?? reply, repliedAt: updated.repliedAt ?? new Date().toISOString() } : r)));
      toast.success('Reply posted.');
      setTarget(null);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const summary = (
    <View style={{ gap: 12, paddingTop: 8, paddingBottom: 12 }}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View accessible accessibilityLabel={`Average rating ${Number(average).toFixed(1)} out of 5 from ${list.total} reviews`} style={{ alignItems: 'center', minWidth: 80 }}>
          <Text variant="display">{list.total ? Number(average).toFixed(1) : '-'}</Text>
          <RatingStars value={Number(average)} size={14} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="subheading">{list.total} {list.total === 1 ? 'review' : 'reviews'}</Text>
          <Text variant="bodySmall" color="textMuted">
            Replies are public and show under the guest's review.
          </Text>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Chip label="All" selected={!onlyUnanswered} onPress={() => setOnlyUnanswered(false)} />
        <Chip label="Needs a reply" selected={onlyUnanswered} onPress={() => setOnlyUnanswered(true)} />
      </View>
    </View>
  );

  if (list.loading) {
    return (
      <Screen scroll edges={STACK_EDGES} topPadding={12}>
        <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Loading reviews">
          <Skeleton height={96} radius={16} />
          <Skeleton height={140} radius={16} />
          <Skeleton height={140} radius={16} />
        </View>
      </Screen>
    );
  }
  if (list.error && list.items.length === 0) {
    return (
      <Screen edges={STACK_EDGES}>
        <ErrorState error={list.error} onRetry={list.reload} />
      </Screen>
    );
  }

  return (
    <Screen edges={STACK_EDGES}>
      <FlatList
        key={columns}
        data={items}
        numColumns={columns}
        keyExtractor={r => String(r.id)}
        columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
        contentContainerStyle={{ gap: 12, paddingBottom: 32, flexGrow: 1 }}
        refreshing={list.refreshing}
        onRefresh={() => {
          list.refresh();
          titles.refresh();
        }}
        onEndReached={list.loadMore}
        onEndReachedThreshold={0.4}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={summary}
        ListEmptyComponent={
          <EmptyState
            icon={Star}
            title={onlyUnanswered ? 'Everything is answered' : 'No reviews yet'}
            message={onlyUnanswered ? 'Nice work. New reviews that need a reply will show here.' : 'Reviews appear after guests finish a stay and rate it.'}
          />
        }
        ListFooterComponent={<View>{list.loadingMore ? <ActivityIndicator accessibilityLabel="Loading more reviews" /> : null}</View>}
        renderItem={({ item }) => (
          <View style={{ flex: 1 }}>
            <Card style={{ gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <Avatar name={item.user?.name} uri={item.user?.avatar} size={40} />
                <View style={{ flex: 1 }}>
                  <Text variant="label" weight="bold" numberOfLines={1}>
                    {item.user?.name ?? 'Guest'}
                  </Text>
                  <Text variant="caption" color="textMuted" accessibilityLabel={`Reviewed ${formatDay(item.createdAt)}`}>
                    {timeAgo(item.createdAt)}
                  </Text>
                </View>
                <RatingStars value={item.rating} size={14} />
              </View>
              {titles.data?.[item.serviceId] ? (
                <Text variant="caption" color="textMuted" numberOfLines={1}>
                  {titles.data[item.serviceId]}
                </Text>
              ) : null}
              {item.comment ? <Text variant="body">{item.comment}</Text> : <Text variant="bodySmall" color="textMuted">The guest left a rating only.</Text>}
              {item.reply ? (
                <View style={{ backgroundColor: colors.primarySoft, borderRadius: radius.lg, padding: 12, gap: 2 }}>
                  <Text variant="caption" color="textOnPrimarySoft" weight="bold">
                    Your reply
                  </Text>
                  <Text variant="bodySmall" color="textOnPrimarySoft">
                    {item.reply}
                  </Text>
                </View>
              ) : null}
              <Button
                title={item.reply ? 'Edit reply' : 'Reply'}
                variant={item.reply ? 'ghost' : 'secondary'}
                size="sm"
                icon={MessageSquareReply}
                onPress={() => open(item)}
                accessibilityLabel={`${item.reply ? 'Edit your reply to' : 'Reply to'} ${item.user?.name ?? 'the guest'}'s review`}
              />
            </Card>
          </View>
        )}
      />
      <BottomSheet
        visible={!!target}
        onClose={() => (saving ? undefined : setTarget(null))}
        title="Reply to review"
        footer={
          <View style={{ gap: 8 }}>
            <Button title="Post reply" fullWidth loading={saving} onPress={send} />
            <Button title="Cancel" variant="ghost" fullWidth disabled={saving} onPress={() => setTarget(null)} />
          </View>
        }>
        <View style={{ gap: 10 }}>
          {target?.comment ? (
            <Text variant="bodySmall" color="textMuted" numberOfLines={4}>
              "{target.comment}"
            </Text>
          ) : null}
          <TextArea label="Your reply" value={text} onChangeText={setText} maxLength={MAX_REPLY} error={err} hint={`${text.length}/${MAX_REPLY}. Be kind and specific; guests and future guests can read this.`} minHeight={120} />
        </View>
      </BottomSheet>
    </Screen>
  );
}

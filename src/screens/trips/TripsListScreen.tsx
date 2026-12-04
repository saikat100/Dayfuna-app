import React, { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarX, Luggage } from 'lucide-react-native';
import { EmptyState, ErrorState, Screen, SegmentedControl, Skeleton, Text } from '../../components/ui';
import { TripCard } from '../../components/trips/TripCard';
import { SEGMENT_LABEL, fetchSegmentPage, sortTrips, type TripSegment } from '../../components/trips/segments';
import { useAuth } from '../../context/AuthContext';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { useResponsive } from '../../hooks/useBreakpoint';
import type { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { Booking } from '../../types';

const OPTIONS = (['upcoming', 'past', 'cancelled'] as TripSegment[]).map(value => ({ value, label: SEGMENT_LABEL[value] }));

const EMPTY: Record<TripSegment, { title: string; message: string; cta?: string }> = {
  upcoming: { title: 'No upcoming trips', message: 'When you request a stay, it shows up here with its status.', cta: 'Find a stay' },
  past: { title: 'No past trips yet', message: 'Completed stays will be listed here, and you can review them.' },
  cancelled: { title: 'Nothing cancelled', message: 'Cancelled and declined requests appear here.' },
};

export function TripsListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const { columns, gutter } = useResponsive();
  const [segment, setSegment] = useState<TripSegment>('upcoming');

  const list = usePaginatedList<Booking>(page => fetchSegmentPage(segment, page), [segment], { enabled: isAuthenticated });
  const { reload } = list;
  const items = useMemo(() => sortTrips(list.items, segment), [list.items, segment]);

  // A booking may have been cancelled or reviewed on the detail screen: refresh quietly on return.
  const { refresh } = list;
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      if (isAuthenticated) refresh();
    }, [isAuthenticated, refresh]),
  );

  const open = (b: Booking) => navigation.navigate('BookingDetail', { bookingId: b.id });

  const header = (
    <View style={{ paddingTop: 8, paddingBottom: 12, gap: 12 }}>
      <Text variant="title" accessibilityRole="header">
        Trips
      </Text>
      <SegmentedControl options={OPTIONS} value={segment} onChange={setSegment} accessibilityLabel="Trip status" />
    </View>
  );

  if (!isAuthenticated) {
    return (
      <Screen scroll topPadding={8}>
        <Text variant="title" accessibilityRole="header">
          Trips
        </Text>
        <EmptyState
          icon={Luggage}
          title="Sign in to see your trips"
          message="Your booking requests, confirmations and past stays live in your account."
          actionLabel="Sign in or create account"
          onAction={() => navigation.navigate('Welcome')}
        />
      </Screen>
    );
  }

  let body: React.ReactElement | null = null;
  if (list.loading) {
    body = (
      <View style={{ gap: 12 }}>
        {[0, 1, 2].map(i => (
          <Skeleton key={i} height={132} radius={16} />
        ))}
      </View>
    );
  } else if (list.error && items.length === 0) {
    body = <ErrorState error={list.error} onRetry={reload} />;
  } else if (items.length === 0) {
    const e = EMPTY[segment];
    body = (
      <EmptyState
        icon={segment === 'cancelled' ? CalendarX : Luggage}
        title={e.title}
        message={e.message}
        actionLabel={e.cta}
        onAction={e.cta ? () => navigation.navigate('Tabs', { screen: 'Explore' }) : undefined}
      />
    );
  }

  return (
    <Screen padded={false} edges={['top', 'left', 'right']}>
      {body ? (
        <View style={{ paddingHorizontal: gutter, flex: 1 }}>
          {header}
          {body}
        </View>
      ) : (
        <FlatList
          key={columns}
          data={items}
          numColumns={columns}
          keyExtractor={b => String(b.id)}
          ListHeaderComponent={header}
          contentContainerStyle={{ paddingHorizontal: gutter, paddingBottom: 24, gap: 12 }}
          columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
          renderItem={({ item }) => (
            <View style={{ flex: 1 }}>
              <TripCard booking={item} onPress={() => open(item)} />
            </View>
          )}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          refreshing={list.refreshing}
          onRefresh={list.refresh}
          ListFooterComponent={
            <>
              {list.loadingMore ? <ActivityIndicator color={colors.primary} style={{ margin: 16 }} /> : null}
              {list.error ? <ErrorState error={list.error} onRetry={list.loadMore} style={{ paddingVertical: 16 }} /> : null}
            </>
          }
        />
      )}
    </Screen>
  );
}

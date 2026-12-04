import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarDays } from 'lucide-react-native';
import { bookingApi } from '../../api';
import { HostBookingRow } from '../../components/host/HostBookingRow';
import { HostHeader } from '../../components/host/HostHeader';
import { CardSkeleton, EmptyState, ErrorState, Screen, SearchBar, SegmentedControl } from '../../components/ui';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useApi } from '../../hooks/useApi';
import { useDebounce } from '../../hooks/useDebounce';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { isPastStatus, SEGMENT_STATUS, type BookingSegment } from '../../lib/host';
import type { HostTabScreenProps, RootStackParamList } from '../../navigation/types';
import type { Booking } from '../../types';

const EMPTY: Record<BookingSegment, { title: string; message: string }> = {
  pending: { title: 'No requests waiting', message: 'When a guest asks to book, you will see it here and can confirm or decline.' },
  upcoming: { title: 'No upcoming stays', message: 'Confirmed bookings that have not started yet appear here.' },
  staying: { title: 'Nobody is staying right now', message: 'Guests you have checked in appear here until you mark them completed.' },
  past: { title: 'No past bookings', message: 'Completed, declined and cancelled bookings appear here.' },
};

const SORT: Record<BookingSegment, { sortBy: 'createdAt' | 'checkIn'; sortOrder: 'asc' | 'desc' }> = {
  pending: { sortBy: 'createdAt', sortOrder: 'asc' },
  upcoming: { sortBy: 'checkIn', sortOrder: 'asc' },
  staying: { sortBy: 'checkIn', sortOrder: 'asc' },
  past: { sortBy: 'checkIn', sortOrder: 'desc' },
};

/** Host bookings: Pending / Upcoming / Staying / Past, search by guest, listing or booking number. */
export function BookingsScreen(_props: HostTabScreenProps<'HostBookings'>) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { columns } = useResponsive();
  const [segment, setSegment] = useState<BookingSegment>('pending');
  const [query, setQuery] = useState('');
  const search = useDebounce(query.trim(), 400);

  const counts = useApi(async () => {
    const one = (status: Booking['status']) => bookingApi.getBookings({ status, limit: 1 }).then(r => r.meta.total);
    const [pending, upcoming, staying] = await Promise.all([one('PENDING'), one('CONFIRMED'), one('IN_PROGRESS')]);
    return { pending, upcoming, staying };
  }, []);

  const list = usePaginatedList(
    p =>
      bookingApi.getBookings({
        page: p,
        limit: 15,
        status: segment === 'past' ? undefined : SEGMENT_STATUS[segment],
        search: search || undefined,
        ...SORT[segment],
      }),
    [segment, search],
  );

  const firstFocus = React.useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else {
        list.refresh();
        counts.refresh();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const items = useMemo(() => (segment === 'past' ? list.items.filter(b => isPastStatus(b.status)) : list.items), [segment, list.items]);

  // The API filters one status at a time, so Past is filtered here: keep loading until the screen has content.
  useEffect(() => {
    if (segment === 'past' && items.length < 8 && list.hasMore && !list.loading && !list.loadingMore && !list.error) list.loadMore();
  }, [segment, items.length, list]);

  const options = [
    // Only Pending carries a count (it is the one that needs action); the other labels must fit 4-up on small phones.
    { value: 'pending' as const, label: 'Pending', count: counts.data?.pending || undefined },
    { value: 'upcoming' as const, label: 'Upcoming' },
    { value: 'staying' as const, label: 'Staying' },
    { value: 'past' as const, label: 'Past' },
  ];

  return (
    <Screen>
      <HostHeader title="Bookings" />
      <View style={{ gap: 12, paddingBottom: 12 }}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search guest, listing or number" />
        <SegmentedControl options={options} value={segment} onChange={setSegment} accessibilityLabel="Booking status" />
      </View>
      {list.loading ? (
        <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Loading bookings">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : list.error && items.length === 0 ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          key={columns}
          data={items}
          numColumns={columns}
          keyExtractor={b => String(b.id)}
          columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
          contentContainerStyle={{ gap: 12, paddingBottom: 32, flexGrow: 1 }}
          refreshing={list.refreshing}
          onRefresh={() => {
            list.refresh();
            counts.refresh();
          }}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            list.hasMore ? <View /> : search ? (
              <EmptyState icon={CalendarDays} title="No matches" message={`Nothing in ${segment} matches "${search}".`} />
            ) : (
              <EmptyState icon={CalendarDays} title={EMPTY[segment].title} message={EMPTY[segment].message} />
            )
          }
          ListFooterComponent={<View>{list.loadingMore ? <ActivityIndicator accessibilityLabel="Loading more bookings" /> : null}</View>}
          renderItem={({ item }) => (
            <View style={{ flex: 1 }}>
              <HostBookingRow booking={item} onPress={() => navigation.navigate('HostBookingDetail', { bookingId: item.id })} />
            </View>
          )}
        />
      )}
    </Screen>
  );
}

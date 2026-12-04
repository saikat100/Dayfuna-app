import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { House, Plus } from 'lucide-react-native';
import { serviceApi } from '../../api';
import { errorMessage } from '../../api/client';
import { HostHeader, SwitchToGuestButton } from '../../components/host/HostHeader';
import { HostListingCard } from '../../components/host/HostListingCard';
import { Button, CardSkeleton, EmptyState, ErrorState, Screen, useConfirm, useToast } from '../../components/ui';
import { useAppMode } from '../../context/AppModeContext';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useHostAgency } from '../../hooks/useHostAgency';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import type { HostTabScreenProps, RootStackParamList } from '../../navigation/types';
import type { Service } from '../../types';

/** Host listings: photo, status, price, rating, bookings, live/paused switch, edit and calendar. */
export function ListingsScreen(_props: HostTabScreenProps<'HostListings'>) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { setMode } = useAppMode();
  const confirm = useConfirm();
  const toast = useToast();
  const { columns } = useResponsive();
  const { agencyId } = useHostAgency();
  const list = usePaginatedList(p => serviceApi.getMyServices(agencyId as number, { page: p, limit: 12 }), [agencyId], { enabled: !!agencyId });
  const [busyId, setBusyId] = useState<number | null>(null);

  const firstFocus = React.useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else list.refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const toggle = async (s: Service, next: boolean) => {
    if (!next) {
      const ok = await confirm({
        title: 'Pause this listing?',
        message: 'Guests will no longer find or book it, and it leaves this list. Dayfuna support can make it live again.',
        confirmLabel: 'Pause listing',
        cancelLabel: 'Keep live',
        destructive: true,
      });
      if (!ok) return;
    }
    setBusyId(s.id);
    try {
      await serviceApi.updateService(s.id, { isActive: next });
      if (next) list.setItems(prev => prev.map(x => (x.id === s.id ? { ...x, isActive: true } : x)));
      else list.setItems(prev => prev.filter(x => x.id !== s.id));
      toast.success(next ? 'Listing is live.' : 'Listing paused.');
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  const add = () => navigation.navigate('ListingEditor', {});
  const header = (
    <HostHeader
      title="Listings"
      subtitle={list.total ? `${list.total} ${list.total === 1 ? 'listing' : 'listings'}` : undefined}
      action={<Button title="Add" size="sm" icon={Plus} onPress={add} accessibilityLabel="Add a listing" />}
    />
  );

  return (
    <Screen>
      {header}
      {list.loading ? (
        <View style={{ gap: 12 }} accessibilityRole="progressbar" accessibilityLabel="Loading listings">
          <CardSkeleton />
          <CardSkeleton />
        </View>
      ) : list.error && list.items.length === 0 ? (
        <ErrorState error={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          key={columns}
          data={list.items}
          numColumns={columns}
          keyExtractor={s => String(s.id)}
          columnWrapperStyle={columns > 1 ? { gap: 12 } : undefined}
          contentContainerStyle={{ gap: 12, paddingBottom: 32, flexGrow: 1 }}
          refreshing={list.refreshing}
          onRefresh={list.refresh}
          onEndReached={list.loadMore}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={House}
              title="No listings yet"
              message="Add your first apartment, house, hotel room or trip. Guests can book it once it is live."
              actionLabel="Add a listing"
              onAction={add}
            />
          }
          ListFooterComponent={
            <View style={{ gap: 12 }}>
              {list.loadingMore ? <ActivityIndicator accessibilityLabel="Loading more listings" /> : null}
              {list.items.length > 0 ? <SwitchToGuestButton onPress={() => setMode('guest')} /> : null}
            </View>
          }
          renderItem={({ item }) => (
            <View style={{ flex: 1 }}>
              <HostListingCard
                service={item}
                busy={busyId === item.id}
                onEdit={() => navigation.navigate('ListingEditor', { serviceId: item.id })}
                onAvailability={() => navigation.navigate('Availability', { serviceId: item.id, title: item.title })}
                onToggleActive={next => toggle(item, next)}
              />
            </View>
          )}
        />
      )}
    </Screen>
  );
}

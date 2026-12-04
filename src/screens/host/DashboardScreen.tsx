import React, { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CalendarCheck, CalendarX, CircleCheck, CirclePlus, Hourglass, Moon, Star, Wallet } from 'lucide-react-native';
import { agencyApi, bookingApi, serviceApi } from '../../api';
import { EarningsChart } from '../../components/host/EarningsChart';
import { HostBookingRow } from '../../components/host/HostBookingRow';
import { HostHeader, SwitchToGuestButton } from '../../components/host/HostHeader';
import { StatTile } from '../../components/host/StatTile';
import { Card, ErrorState, ListRow, Screen, SectionHeader, Skeleton, Text } from '../../components/ui';
import { useAppMode } from '../../context/AppModeContext';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { useHostAgency } from '../../hooks/useHostAgency';
import { formatDay, todayISO } from '../../lib/dates';
import { formatCurrency, plural } from '../../lib/format';
import { computeHostStats, withServerStats } from '../../lib/host';
import { isStay } from '../../lib/stay';
import type { HostTabScreenProps, RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { AgencyDashboard, Booking, Service } from '../../types';

interface DashboardData {
  summary: AgencyDashboard;
  services: Service[];
  bookings: Booking[];
}

async function load(): Promise<DashboardData> {
  const q = (status: Booking['status']) => bookingApi.getBookings({ status, limit: 100, sortBy: 'checkIn', sortOrder: 'desc' });
  const [summary, services, pending, confirmed, inProgress, completed] = await Promise.all([
    agencyApi.getAgencyDashboard(),
    serviceApi.getMyServices({ status: 'active', limit: 100 }),
    q('PENDING'),
    q('CONFIRMED'),
    q('IN_PROGRESS'),
    q('COMPLETED'),
  ]);
  return {
    summary,
    services: services.data,
    bookings: [...pending.data, ...confirmed.data, ...inProgress.data, ...completed.data],
  };
}

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

/** Host "Today": what needs a response, arrivals and departures, this month, quick actions. */
export function DashboardScreen(_props: HostTabScreenProps<'HostDashboard'>) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useTheme();
  const { user } = useAuth();
  const { setMode } = useAppMode();
  const { agencyId } = useHostAgency();
  const { data, error, loading, refreshing, refetch, refresh } = useApi(() => load(), [agencyId], { enabled: !!agencyId });

  // Pending requests change from other screens: refresh quietly when returning.
  const firstFocus = React.useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) firstFocus.current = false;
      else refresh();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const today = todayISO();
  const stats = useMemo(
    () => (data ? withServerStats(computeHostStats(data.bookings, today, data.services.filter(s => isStay(s)).length), data.summary) : null),
    [data, today],
  );
  const openBooking = (id: number) => navigation.navigate('HostBookingDetail', { bookingId: id });
  const first = (user?.name ?? '').split(' ')[0];

  const header = (
    <HostHeader
      title={first ? `${greeting()}, ${first}` : 'Today'}
      subtitle={formatDay(today, true)}
      action={<SwitchToGuestButton onPress={() => setMode('guest')} />}
    />
  );

  if (loading || (!data && !error)) {
    return (
      <Screen scroll>
        {header}
        <View style={{ gap: 12 }} accessibilityLabel="Loading your dashboard" accessibilityRole="progressbar">
          <Skeleton height={84} radius={16} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Skeleton height={120} radius={16} style={{ flex: 1 }} />
            <Skeleton height={120} radius={16} style={{ flex: 1 }} />
          </View>
          <Skeleton height={200} radius={16} />
        </View>
      </Screen>
    );
  }
  if (error || !data || !stats) {
    return (
      <Screen scroll>
        {header}
        <ErrorState error={error} onRetry={refetch} />
      </Screen>
    );
  }

  const pendingCount = stats.pending.length;
  return (
    <Screen scroll onRefresh={refresh} refreshing={refreshing} contentContainerStyle={{ paddingBottom: 32 }}>
      {header}
      <View style={{ gap: 20 }}>
        <Card
          onPress={() => navigation.navigate('Tabs', { screen: 'HostBookings' })}
          accessibilityLabel={pendingCount ? `${plural(pendingCount, 'request')} waiting for your response` : 'No requests waiting'}
          accessibilityHint="Opens bookings"
          variant={pendingCount ? 'elevated' : 'flat'}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: pendingCount ? colors.warningSoft : colors.successSoft,
              }}>
              {pendingCount ? <Hourglass size={22} color={colors.textOnWarningSoft} /> : <CircleCheck size={22} color={colors.textOnSuccessSoft} />}
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="heading">{pendingCount ? `${plural(pendingCount, 'request')} to answer` : 'You are all caught up'}</Text>
              <Text variant="bodySmall" color="textMuted">
                {pendingCount ? 'Guests are waiting. Confirm or decline to hold their dates.' : 'New booking requests will show up here.'}
              </Text>
            </View>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          <StatTile label="Arriving today" value={String(stats.arrivals.length)} icon={CalendarCheck} tone="primary" caption={stats.arrivals.length ? 'Check-ins' : 'None'} />
          <StatTile label="Leaving today" value={String(stats.departures.length)} icon={CalendarX} tone="accent" caption={`${stats.inHouse.length} staying now`} />
        </View>

        {stats.pending.length > 0 ? (
          <View style={{ gap: 10 }}>
            <SectionHeader title="Needs your response" actionLabel="See all" onAction={() => navigation.navigate('Tabs', { screen: 'HostBookings' })} actionAccessibilityLabel="See all booking requests" />
            {stats.pending.slice(0, 3).map(b => (
              <HostBookingRow key={b.id} booking={b} onPress={() => openBooking(b.id)} />
            ))}
          </View>
        ) : null}

        {stats.arrivals.length + stats.departures.length > 0 ? (
          <View style={{ gap: 10 }}>
            <SectionHeader title="Today's guests" />
            {[...stats.arrivals, ...stats.departures].map(b => (
              <HostBookingRow key={b.id} booking={b} onPress={() => openBooking(b.id)} />
            ))}
          </View>
        ) : null}

        <View style={{ gap: 10 }}>
          <SectionHeader title={`${stats.monthLabelShort} so far`} subtitle="Booked from stays starting this month" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <StatTile label="Booked revenue" value={formatCurrency(stats.monthEarnings)} icon={Wallet} tone="action" caption={plural(stats.monthBookings, 'booking')} />
            <StatTile label="Occupancy" value={`${stats.occupancy}%`} icon={Moon} tone="primary" caption="Nights booked" />
          </View>
          <Card variant="outlined">
            <EarningsChart bars={stats.bars} />
          </Card>
          <Text variant="caption" color="textMuted">
            All time: {formatCurrency(data.summary.totalRevenue)} paid, {plural(data.summary.totalBookings, 'booking')}.
          </Text>
        </View>

        <View style={{ gap: 4 }}>
          <SectionHeader title="Quick actions" />
          <Card padding={0} variant="outlined">
            <ListRow title="Add a listing" subtitle="Apartment, house, hotel room or trip" icon={CirclePlus} onPress={() => navigation.navigate('ListingEditor', {})} />
            <ListRow
              title="Reviews"
              subtitle={data.summary.averageRating ? `Average ${Number(data.summary.averageRating).toFixed(1)} out of 5` : 'Reply to guest reviews'}
              icon={Star}
              onPress={() => navigation.navigate('HostReviews')}
            />
          </Card>
        </View>
      </View>
    </Screen>
  );
}

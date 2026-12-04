import React, { useState } from 'react';
import { ActivityIndicator, FlatList, Linking, RefreshControl, View } from 'react-native';
import { BadgeCheck, Globe, Mail, MapPin, MoreHorizontal, Phone, ShieldAlert, Star, UserX } from 'lucide-react-native';
import { agencyApi, reviewApi, serviceApi } from '../../api';
import { ActionMenu } from '../../components/moderation/ActionMenu';
import { ReportSheet, type ReportTarget } from '../../components/moderation/ReportSheet';
import { useAuth } from '../../context/AuthContext';
import { useBlockUser } from '../../hooks/useBlockUser';
import { useRequireAuth } from '../../navigation/useRequireAuth';
import { ReviewItem } from '../../components/service/ReviewItem';
import { ServiceCard } from '../../components/service/ServiceCard';
import { ServiceImage } from '../../components/service/ServiceImage';
import { Avatar, EmptyState, ErrorState, IconButton, ListRow, Screen, SegmentedControl, Skeleton, Text } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useResponsive } from '../../hooks/useBreakpoint';
import { usePaginatedList } from '../../hooks/usePaginatedList';
import { plural } from '../../lib/format';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { Review, Service } from '../../types';

type Tab = 'stays' | 'reviews';

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View accessible accessibilityLabel={`${value} ${label}`} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Text variant="heading" weight="extrabold">
        {value}
      </Text>
      <Text variant="caption" color="textMuted">
        {label}
      </Text>
    </View>
  );
}

/** Host profile: cover, trust signals, about, contact, their stays and guest reviews. */
export function AgencyProfileScreen({ navigation, route }: RootStackScreenProps<'AgencyProfile'>) {
  const { slug } = route.params;
  const { colors, radius } = useTheme();
  const { columns, gutter, isTablet, contentWidth } = useResponsive();
  const [tab, setTab] = useState<Tab>('stays');
  const agencyQ = useApi(() => agencyApi.getAgencyBySlug(slug), [slug]);
  const agency = agencyQ.data;

  const stays = usePaginatedList(p => serviceApi.getServices({ agencyId: agency!.id, page: p, limit: 10 }), [agency?.id], { enabled: !!agency });
  const reviews = usePaginatedList(p => reviewApi.getAgencyReviews(agency!.id, { page: p, limit: 10 }), [agency?.id], {
    enabled: !!agency && tab === 'reviews',
  });
  const active = tab === 'stays' ? stays : reviews;
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const blockUser = useBlockUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState<ReportTarget | null>(null);
  const hostUserId = agency?.userId;
  const ownProfile = !!user && (user.agency?.id === agency?.id || user.id === hostUserId);

  // Report / block the host from the header (not on your own profile).
  React.useEffect(() => {
    navigation.setOptions({
      headerRight:
        agency && hostUserId && !ownProfile
          ? () => <IconButton icon={MoreHorizontal} accessibilityLabel="More options" accessibilityHint="Report or block this host" onPress={() => setMenuOpen(true)} />
          : undefined,
    });
  }, [navigation, agency, hostUserId, ownProfile]);
  const isOwnReview = (r: Review) => !!user && (r.userId === user.id || r.user?.id === user.id);

  if (agencyQ.loading) {
    return (
      <Screen scroll padded={false} edges={['left', 'right']}>
        <View accessible accessibilityLabel="Loading host" style={{ gap: 14 }}>
          <Skeleton height={140} radius={0} />
          <View style={{ padding: 16, gap: 12 }}>
            <Skeleton height={28} width="60%" />
            <Skeleton height={16} width="40%" />
            <Skeleton height={80} />
          </View>
        </View>
      </Screen>
    );
  }
  if (agencyQ.error || !agency) {
    return (
      <Screen>
        <ErrorState
          error={agencyQ.error}
          title={agencyQ.error?.isNotFound ? 'Host not found' : undefined}
          message={agencyQ.error?.isNotFound ? 'This profile may have been removed.' : undefined}
          onRetry={agencyQ.refetch}
        />
      </Screen>
    );
  }

  const header = (
    <View>
      <View>
        <ServiceImage uri={agency.coverImage} style={{ width: '100%', height: isTablet ? 200 : 140, borderRadius: isTablet ? radius.xl : 0 }} />
        <View style={{ paddingHorizontal: gutter, marginTop: -36 }}>
          <View style={{ borderWidth: 3, borderColor: colors.background, borderRadius: radius.xl + 3, alignSelf: 'flex-start', backgroundColor: colors.background }}>
            <Avatar name={agency.name} uri={agency.logo} size={72} />
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: gutter, paddingTop: 12, gap: 6 }}>
        <Text variant="title" accessibilityRole="header">
          {agency.name}
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
          {agency.isVerified ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} accessible accessibilityLabel="Verified host">
              <BadgeCheck size={16} color={colors.primary} />
              <Text variant="label" color="primary" weight="bold">
                Verified
              </Text>
            </View>
          ) : null}
          {agency.city || agency.country ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color={colors.textMuted} />
              <Text variant="bodySmall" color="textMuted">
                {[agency.city, agency.country].filter(Boolean).join(', ')}
              </Text>
            </View>
          ) : null}
        </View>
        <View
          style={{
            flexDirection: 'row',
            marginTop: 12,
            paddingVertical: 14,
            borderRadius: radius.xl,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
          }}>
          <Stat value={agency.totalReviews > 0 ? Number(agency.rating).toFixed(1) : 'New'} label={agency.totalReviews > 0 ? plural(agency.totalReviews, 'review') : 'no reviews yet'} />
          <Stat value={String(agency._count?.services ?? stays.total)} label={(agency._count?.services ?? stays.total) === 1 ? 'listing' : 'listings'} />
          {agency.totalBookings != null ? <Stat value={String(agency.totalBookings)} label={agency.totalBookings === 1 ? 'booking' : 'bookings'} /> : null}
        </View>
        {agency.description ? (
          <Text variant="body" style={{ marginTop: 12 }}>
            {agency.description}
          </Text>
        ) : null}
        <View style={{ marginTop: 8 }}>
          {agency.phone ? <ListRow icon={Phone} title={agency.phone} accessibilityLabel={`Call ${agency.name}`} onPress={() => Linking.openURL(`tel:${agency.phone}`).catch(() => undefined)} noChevron /> : null}
          {agency.email ? <ListRow icon={Mail} title={agency.email} accessibilityLabel={`Email ${agency.name}`} onPress={() => Linking.openURL(`mailto:${agency.email}`).catch(() => undefined)} noChevron /> : null}
          {agency.website ? <ListRow icon={Globe} title={agency.website.replace(/^https?:\/\//, '')} accessibilityLabel={`Open ${agency.name} website`} onPress={() => Linking.openURL(agency.website as string).catch(() => undefined)} noChevron /> : null}
        </View>
        <SegmentedControl
          accessibilityLabel="Host content"
          value={tab}
          onChange={v => setTab(v as Tab)}
          options={[
            { value: 'stays', label: 'Listings' },
            { value: 'reviews', label: 'Reviews' },
          ]}
        />
        <View style={{ height: 8 }} />
      </View>
    </View>
  );

  const stayTab = tab === 'stays';
  return (
    <Screen padded={false} edges={['left', 'right']} constrain={false}>
      <FlatList<Service | Review>
        key={`${tab}-${stayTab ? columns : 1}`}
        data={active.items as (Service | Review)[]}
        numColumns={stayTab ? columns : 1}
        keyExtractor={i => `${tab}-${i.id}`}
        ListHeaderComponent={header}
        // Tablets: keep the header and rows in a centred column instead of stretching across the screen.
        contentContainerStyle={{ gap: stayTab ? 16 : 20, paddingBottom: 32, width: '100%', maxWidth: isTablet ? contentWidth : undefined, alignSelf: 'center' }}
        columnWrapperStyle={stayTab && columns > 1 ? { gap: 16, paddingHorizontal: gutter } : undefined}
        renderItem={({ item }) =>
          stayTab ? (
            <ServiceCard service={item as Service} variant={columns > 1 ? 'grid' : 'list'} style={columns > 1 ? { flex: 1 } : { marginHorizontal: gutter }} />
          ) : (
            <View style={{ paddingHorizontal: gutter }}>
              <ReviewItem
                review={item as Review}
                onReport={isOwnReview(item as Review) ? undefined : () => requireAuth(() => setReporting({ type: 'REVIEW', id: (item as Review).id, label: `the review by ${(item as Review).user?.name ?? 'this guest'}` }), 'Sign in to report a review')}
              />
            </View>
          )
        }
        onEndReached={active.loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={active.refreshing}
            onRefresh={() => {
              agencyQ.refresh();
              active.refresh();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          active.loading ? (
            <View style={{ paddingHorizontal: gutter, gap: 16 }}>
              <Skeleton height={stayTab ? 260 : 80} radius={radius.xl} />
              <Skeleton height={stayTab ? 260 : 80} radius={radius.xl} />
            </View>
          ) : active.error ? (
            <ErrorState error={active.error} onRetry={active.reload} />
          ) : (
            <EmptyState
              icon={stayTab ? MapPin : Star}
              title={stayTab ? 'No listings yet' : 'No reviews yet'}
              message={stayTab ? 'This host has no active listings right now.' : 'Guests can review after their stay.'}
            />
          )
        }
        ListFooterComponent={active.loadingMore ? <ActivityIndicator color={colors.primary} style={{ padding: 16 }} accessibilityLabel="Loading more" /> : <View />}
      />
      <ActionMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        title={agency.name}
        actions={[
          { key: 'report', label: `Report ${agency.name}`, icon: ShieldAlert, onPress: () => requireAuth(() => setReporting({ type: 'USER', id: hostUserId as number, label: agency.name }), 'Sign in to report a host') },
          { key: 'block', label: `Block ${agency.name}`, icon: UserX, destructive: true, onPress: () =>
              requireAuth(() => {
                blockUser(hostUserId as number, agency.name);
              }, 'Sign in to block a host') },
        ]}
      />
      <ReportSheet target={reporting} onClose={() => setReporting(null)} />
    </Screen>
  );
}

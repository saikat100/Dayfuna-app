import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Image, RefreshControl, ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { bannerApi, blogApi, categoryApi, serviceApi } from '../../api';
import { BlogCard, BLOG_CARD_COMPACT_WIDTH } from '../../components/explore/BlogCard';
import { CategoryTile } from '../../components/explore/CategoryTile';
import { DestinationTile } from '../../components/explore/DestinationTile';
import { PromoBanner } from '../../components/explore/PromoBanner';
import { Rail } from '../../components/explore/Rail';
import { COMPACT_CARD_WIDTH, ServiceCard } from '../../components/service/ServiceCard';
import { Bunting, ErrorState, PaintedFrame, SearchBar, SectionHeader, Skeleton, Text, Button } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useDestinations } from '../../hooks/useDestinations';
import { resolveBannerLink, type BannerTarget } from '../../lib/explore';
import { propertyTypeForCategory } from '../../lib/stay';
import type { GuestTabScreenProps } from '../../navigation/types';
import { palette, useTheme } from '../../theme';
import type { Banner, ServiceCategory } from '../../types';

const HERO_BG = palette.scales.teal[900];
const WORDMARK = require('../../assets/logo-light.png');
const STREET_ORDER = ['APARTMENT', 'HOUSE', 'HOTEL_ROOM', 'TRAVEL_PACKAGE'];

/** Explore tab: hero + search entry, categories, featured and new stays, destinations, stories, banners. */
export function HomeScreen({ navigation }: GuestTabScreenProps<'Explore'>) {
  const { colors, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const heroH = useRef(400);
  const [pastHero, setPastHero] = useState(false);
  const { gutter, contentWidth, isTablet, columns, tileColumns } = useResponsive();
  const { isAuthenticated } = useAuth();
  const [refreshing, setRefreshing] = useState(false);

  const categories = useApi(() => categoryApi.getCategories(), []);
  const featured = useApi(() => serviceApi.getFeaturedServices(8), []);
  const fresh = useApi(() => serviceApi.getServices({ limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }), []);
  const banners = useApi(() => bannerApi.getActiveBanners(), []);
  const blogs = useApi(() => blogApi.getBlogs({ limit: 4 }), []);
  const destinations = useDestinations();

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([categories.refresh(), featured.refresh(), fresh.refresh(), banners.refresh(), blogs.refresh(), destinations.refresh()]);
    setRefreshing(false);
  }, [categories, featured, fresh, banners, blogs, destinations]);

  const street = useMemo(() => {
    const list = (categories.data ?? []).filter((c: ServiceCategory) => c.isActive && propertyTypeForCategory(c.name));
    return list.sort((a, b) => STREET_ORDER.indexOf(propertyTypeForCategory(a.name) ?? '') - STREET_ORDER.indexOf(propertyTypeForCategory(b.name) ?? ''));
  }, [categories.data]);

  const openBanner = (target: BannerTarget) => {
    switch (target.name) {
      case 'Search':
        navigation.navigate('Search', target.params);
        break;
      case 'BlogList':
        navigation.navigate('BlogList');
        break;
      case 'Register':
        navigation.navigate('Register', target.params);
        break;
      case 'ServiceDetail':
        navigation.navigate('ServiceDetail', target.params);
        break;
      case 'AgencyProfile':
        navigation.navigate('AgencyProfile', target.params);
        break;
      case 'BlogDetail':
        navigation.navigate('BlogDetail', target.params);
        break;
    }
  };

  // Signed-in users cannot open the sign-up screen, so banners that point there are skipped.
  const usable = (b: Banner) => {
    const t = resolveBannerLink(b.link);
    return !!t && !(t.name === 'Register' && isAuthenticated);
  };
  const heroBanners = (banners.data ?? []).filter(b => b.position === 'HOME_HERO' && usable(b));
  const midBanners = (banners.data ?? []).filter(b => b.position === 'HOME_MID' && usable(b));
  const bannerWidth = Math.min(contentWidth - gutter * 2, 560);
  const bannerHeight = Math.round(bannerWidth * 0.5);

  const bannerRail = (list: Banner[]) =>
    list.length === 0 ? null : list.length === 1 ? (
      <View style={{ paddingHorizontal: gutter }}>
        <PromoBanner banner={list[0]} width={contentWidth - gutter * 2} height={bannerHeight} onPress={() => openBanner(resolveBannerLink(list[0].link) as BannerTarget)} />
      </View>
    ) : (
      <Rail
        data={list}
        gutter={gutter}
        keyOf={b => String(b.id)}
        render={b => <PromoBanner banner={b} width={bannerWidth} height={bannerHeight} onPress={() => openBanner(resolveBannerLink(b.link) as BannerTarget)} />}
      />
    );

  const railSkeleton = (h: number, w: number) => (
    <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: gutter }} accessible accessibilityLabel="Loading">
      <Skeleton width={w} height={h} radius={radius.xl} />
      <Skeleton width={w} height={h} radius={radius.xl} />
    </View>
  );

  const section = (gap = 12) => ({ gap, marginTop: 28 });
  const colGap = 16;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={pastHero && !isDark ? 'dark-content' : 'light-content'} />
      <ScrollView
        scrollEventThrottle={32}
        onScroll={e => {
          const past = e.nativeEvent.contentOffset.y > heroH.current - insets.top;
          if (past !== pastHero) setPastHero(past);
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refreshAll} tintColor={palette.scales.marigold[400]} colors={[colors.primary]} progressViewOffset={insets.top} />}>
        {/* Hero */}
        <View style={{ backgroundColor: HERO_BG, paddingTop: insets.top + 16 }} onLayout={e => (heroH.current = e.nativeEvent.layout.height)}>
          <View style={{ width: '100%', maxWidth: contentWidth, alignSelf: 'center', paddingHorizontal: gutter }}>
            <Image source={WORDMARK} accessibilityLabel="Dayfuna" accessibilityRole="image" resizeMode="contain" style={{ height: 36, width: 36 * (926 / 269), marginBottom: 20, marginLeft: -4 }} />
            <Text variant="display" accessibilityRole="header" style={{ color: palette.paper, fontSize: isTablet ? 46 : 36, lineHeight: isTablet ? 52 : 42 }}>
              Find your next <Text variant="display" style={{ color: palette.scales.marigold[400], fontSize: isTablet ? 46 : 36, lineHeight: isTablet ? 52 : 42 }}>stay</Text> or{' '}
              <Text variant="display" style={{ color: palette.scales.marigold[400], fontSize: isTablet ? 46 : 36, lineHeight: isTablet ? 52 : 42 }}>trip</Text>
            </Text>
            <Text variant="body" style={{ color: palette.scales.teal[100], marginTop: 10 }}>
              Apartments, houses, hotels and travel packages from hosts across Bangladesh.
            </Text>
            <PaintedFrame paint="marigold" tilt={-0.5} style={{ marginTop: 24, marginBottom: 28 }} bodyStyle={{ padding: 12 }}>
              <SearchBar placeholder="Search a city, area or place" onPressField={() => navigation.navigate('Search')} />
            </PaintedFrame>
          </View>
          <Bunting width={contentWidth} height={14} />
        </View>

        {/* Categories */}
        <View style={{ width: '100%', maxWidth: contentWidth, alignSelf: 'center' }}>
          <View style={[section(), { paddingHorizontal: gutter }]}>
            <SectionHeader title="What are you looking for?" />
            {categories.loading ? (
              <Skeleton height={236} radius={radius.xl} />
            ) : categories.error ? (
              <ErrorState error={categories.error} onRetry={categories.refetch} style={{ paddingVertical: 16 }} />
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
                {street.map(c => (
                  <View key={c.id} style={{ width: tileColumns >= 4 ? '23.5%' : '47.8%', flexGrow: 1 }}>
                    <CategoryTile category={c} onPress={() => navigation.navigate('Search', { categoryId: c.id })} />
                  </View>
                ))}
              </View>
            )}
          </View>

          {heroBanners.length > 0 ? <View style={{ marginTop: 28 }}>{bannerRail(heroBanners)}</View> : null}

          {/* Featured */}
          <View style={section()}>
            <View style={{ paddingHorizontal: gutter }}>
              <SectionHeader
                title="Featured stays"
                subtitle="Hand-picked places guests love"
                actionLabel="See all"
                actionAccessibilityLabel="See all top rated stays"
                onAction={() => navigation.navigate('Search', { sortBy: 'rating', sortOrder: 'desc' })}
              />
            </View>
            {featured.loading ? (
              railSkeleton(300, COMPACT_CARD_WIDTH)
            ) : featured.error ? (
              <ErrorState error={featured.error} onRetry={featured.refetch} style={{ paddingVertical: 16 }} />
            ) : (
              <Rail data={featured.data ?? []} gutter={gutter} keyOf={s => String(s.id)} render={s => <ServiceCard service={s} variant="compact" />} />
            )}
          </View>

          {/* Destinations */}
          {destinations.loading || (destinations.data && destinations.data.length > 0) ? (
            <View style={section()}>
              <View style={{ paddingHorizontal: gutter }}>
                <SectionHeader title="Popular destinations" subtitle="Beaches, hills, tea gardens and cities" />
              </View>
              {destinations.loading ? (
                railSkeleton(178, 148)
              ) : (
                <Rail
                  data={destinations.data ?? []}
                  gutter={gutter}
                  keyOf={d => d.city}
                  render={d => <DestinationTile destination={d} onPress={() => navigation.navigate('Search', { city: d.city })} />}
                />
              )}
            </View>
          ) : null}

          {midBanners.length > 0 ? <View style={{ marginTop: 28 }}>{bannerRail(midBanners)}</View> : null}

          {/* New stays */}
          <View style={[section(), { paddingHorizontal: gutter }]}>
            <SectionHeader
              title="New on Dayfuna"
              actionLabel="See all"
              actionAccessibilityLabel="See all newest stays"
              onAction={() => navigation.navigate('Search', { sortBy: 'createdAt', sortOrder: 'desc' })}
            />
            {fresh.loading ? (
              <Skeleton height={300} radius={radius.xl} />
            ) : fresh.error ? (
              <ErrorState error={fresh.error} onRetry={fresh.refetch} style={{ paddingVertical: 16 }} />
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: colGap }}>
                {(fresh.data?.data ?? []).slice(0, columns > 1 ? 6 : 4).map(s => (
                  <View key={s.id} style={{ width: columns > 1 ? `${100 / columns - 2}%` : '100%', flexGrow: 1 }}>
                    <ServiceCard service={s} variant={columns > 1 ? 'grid' : 'list'} />
                  </View>
                ))}
              </View>
            )}
            <Button title="Browse all stays" variant="secondary" fullWidth onPress={() => navigation.navigate('Search')} />
          </View>

          {/* Stories */}
          {blogs.loading || (blogs.data && blogs.data.data.length > 0) ? (
            <View style={section()}>
              <View style={{ paddingHorizontal: gutter }}>
                <SectionHeader title="Travel stories" actionLabel="See all" actionAccessibilityLabel="See all travel stories" onAction={() => navigation.navigate('BlogList')} />
              </View>
              {blogs.loading ? (
                railSkeleton(220, BLOG_CARD_COMPACT_WIDTH)
              ) : (
                <Rail data={blogs.data?.data ?? []} gutter={gutter} keyOf={b => String(b.id)} render={b => <BlogCard compact blog={b} onPress={() => navigation.navigate('BlogDetail', { slug: b.slug })} />} />
              )}
            </View>
          ) : null}
        </View>
      </ScrollView>
      {pastHero ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: insets.top, backgroundColor: colors.background }} />
      ) : null}
    </View>
  );
}

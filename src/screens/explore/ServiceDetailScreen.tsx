import React, { useEffect, useMemo, useState } from 'react';
import { Linking, ScrollView, Share, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Bath,
  Bed,
  BedDouble,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronRight,
  ExternalLink,
  LogIn,
  LogOut,
  MapPin,
  Flag,
  MoreHorizontal,
  Share2,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { reviewApi } from '../../api';
import { ActionMenu } from '../../components/moderation/ActionMenu';
import { ReportSheet, type ReportTarget } from '../../components/moderation/ReportSheet';
import { useAuth } from '../../context/AuthContext';
import { useRequireAuth } from '../../navigation/useRequireAuth';
import { PhotoCarousel } from '../../components/explore/PhotoCarousel';
import { DetailSection } from '../../components/service/DetailSection';
import { FavouriteButton } from '../../components/service/FavouriteButton';
import { ReviewItem } from '../../components/service/ReviewItem';
import {
  Avatar,
  Badge,
  Button,
  Divider,
  ErrorState,
  IconButton,
  Pressable,
  RatingStars,
  Skeleton,
  StickyFooterBar,
  Text,
} from '../../components/ui';
import { WEB_BASE_URL } from '../../config/env';
import { useApi } from '../../hooks/useApi';
import { useResponsive } from '../../hooks/useBreakpoint';
import { rememberService, useAvailability, useService } from '../../hooks/useService';
import { amenityDef } from '../../lib/amenities';
import { formatClock, nightsBetween, todayISO } from '../../lib/dates';
import { bookingKind, packageTotal } from '../../lib/explore';
import { formatCurrency, plural } from '../../lib/format';
import {
  CANCELLATION_LABEL,
  CANCELLATION_NOTE,
  CANCELLATION_TEXT,
  PROPERTY_TYPE_LABEL,
  locationLine,
  mapsUrl,
  priceUnitLabel,
  quoteStay,
  validateStayRequest,
} from '../../lib/stay';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { Review, Service } from '../../types';

const AMENITY_PREVIEW = 8;
const REVIEWS_PAGE = 5;

function Fact({ Icon, label }: { Icon: LucideIcon; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <Icon size={20} color={colors.primary} />
      <Text variant="label">{label}</Text>
    </View>
  );
}

function DetailSkeleton({ width }: { width: number }) {
  return (
    <View accessible accessibilityLabel="Loading listing" style={{ gap: 16 }}>
      <Skeleton width={width} height={Math.round((width * 3) / 4)} radius={0} />
      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <Skeleton height={28} width="85%" />
        <Skeleton height={16} width="55%" />
        <Skeleton height={72} />
        <Skeleton height={120} />
      </View>
    </View>
  );
}

/** Listing detail: photos, facts, host, amenities, rules, availability, reviews, and the booking bar. */
export function ServiceDetailScreen({ navigation, route }: RootStackScreenProps<'ServiceDetail'>) {
  const { slug, checkIn, checkOut, guests } = route.params;
  const { colors, radius, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { contentWidth, gutter, isTablet } = useResponsive();
  const { data: service, loading, error, refetch } = useService(slug);
  const [descOpen, setDescOpen] = useState(false);
  const [amenitiesOpen, setAmenitiesOpen] = useState(false);
  const [reviewCount, setReviewCount] = useState(REVIEWS_PAGE);
  const { user } = useAuth();
  const requireAuth = useRequireAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [reporting, setReporting] = useState<ReportTarget | null>(null);
  const ownListing = !!service && !!user?.agency && user.agency.id === service.agencyId;

  useEffect(() => {
    if (service) rememberService(service);
  }, [service]);

  const kind = service ? bookingKind(service) : 'stay';
  const reviews = useApi(() => reviewApi.getServiceReviews(service!.id, { limit: 20 }), [service?.id], { enabled: !!service });
  const availability = useAvailability(service?.id, kind === 'stay');

  const photos = useMemo(
    () => Array.from(new Set([service?.thumbnail, ...(service?.gallery ?? [])].filter((p): p is string => !!p))),
    [service],
  );

  const columnWidth = contentWidth;
  const heroHeight = Math.round(isTablet ? columnWidth * 0.62 : (columnWidth * 3) / 4);

  const overlayButtons = (
    <View
      pointerEvents="box-none"
      style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, flexDirection: 'row', justifyContent: 'space-between', zIndex: 2 }}>
      <IconButton
        icon={ArrowLeft}
        accessibilityLabel="Go back"
        onPress={() => navigation.goBack()}
        style={{ backgroundColor: colors.surface, ...shadows.card }}
      />
      {service ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <IconButton
            icon={Share2}
            accessibilityLabel="Share this listing"
            onPress={() =>
              Share.share({
                title: service.title,
                message: `${service.title} on Dayfuna\n${WEB_BASE_URL}/services/${service.slug}`,
                url: `${WEB_BASE_URL}/services/${service.slug}`,
              }).catch(() => undefined)
            }
            style={{ backgroundColor: colors.surface, ...shadows.card }}
          />
          <FavouriteButton service={service} />
          {!ownListing ? (
            <IconButton
              icon={MoreHorizontal}
              accessibilityLabel="More options"
              accessibilityHint="Report this listing"
              onPress={() => setMenuOpen(true)}
              style={{ backgroundColor: colors.surface, ...shadows.card }}
            />
          ) : null}
        </View>
      ) : null}
    </View>
  );

  if (loading && !service) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {overlayButtons}
        <DetailSkeleton width={columnWidth} />
      </View>
    );
  }
  if (error || !service) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 56 }}>
        {overlayButtons}
        <ErrorState
          error={error}
          title={error?.isNotFound ? 'Listing not found' : undefined}
          message={error?.isNotFound ? 'This listing may have been removed.' : undefined}
          onRetry={refetch}
        />
      </View>
    );
  }

  const reportReview = (r: Review) =>
    requireAuth(() => setReporting({ type: 'REVIEW', id: r.id, label: `the review by ${r.user?.name ?? 'this guest'}` }), 'Sign in to report a review');
  const isOwnReview = (r: Review) => !!user && (r.userId === user.id || r.user?.id === user.id);

  return (
    <>
    <DetailBody
      service={service}
      kind={kind}
      photos={photos}
      overlayButtons={overlayButtons}
      heroHeight={heroHeight}
      columnWidth={columnWidth}
      gutter={gutter}
      reviewList={reviews.data?.data ?? []}
      reviewTotal={reviews.data?.meta.total ?? service.totalReviews}
      reviewsLoading={reviews.loading}
      reviewsError={reviews.error}
      retryReviews={reviews.refetch}
      reviewCount={reviewCount}
      onMoreReviews={() => setReviewCount(c => c + REVIEWS_PAGE)}
      descOpen={descOpen}
      onToggleDesc={() => setDescOpen(o => !o)}
      amenitiesOpen={amenitiesOpen}
      onToggleAmenities={() => setAmenitiesOpen(o => !o)}
      availabilityLoaded={!!availability.data}
      minNights={availability.data?.minNights ?? service.minNights ?? 1}
      maxNights={availability.data?.maxNights ?? service.maxNights ?? null}
      routeDates={{ checkIn, checkOut, guests }}
      radius={radius.xl}
      navigate={navigation}
      onReportReview={reportReview}
      isOwnReview={isOwnReview}
    />
    <ActionMenu
      visible={menuOpen}
      onClose={() => setMenuOpen(false)}
      title="Options"
      actions={[
        {
          key: 'report',
          label: 'Report this listing',
          icon: Flag,
          destructive: true,
          hint: 'Sends it to the Dayfuna team',
          onPress: () => requireAuth(() => setReporting({ type: 'SERVICE', id: service.id, label: 'this listing' }), 'Sign in to report a listing'),
        },
      ]}
    />
    <ReportSheet target={reporting} onClose={() => setReporting(null)} />
    </>
  );
}

type Nav = RootStackScreenProps<'ServiceDetail'>['navigation'];

interface BodyProps {
  service: Service;
  kind: ReturnType<typeof bookingKind>;
  photos: string[];
  overlayButtons: React.ReactNode;
  heroHeight: number;
  columnWidth: number;
  gutter: number;
  reviewList: Review[];
  reviewTotal: number;
  reviewsLoading: boolean;
  reviewsError: unknown;
  retryReviews: () => void;
  reviewCount: number;
  onMoreReviews: () => void;
  descOpen: boolean;
  onToggleDesc: () => void;
  amenitiesOpen: boolean;
  onToggleAmenities: () => void;
  availabilityLoaded: boolean;
  minNights: number;
  maxNights: number | null;
  routeDates: { checkIn?: string; checkOut?: string; guests?: number };
  radius: number;
  navigate: Nav;
  onReportReview: (r: Review) => void;
  isOwnReview: (r: Review) => boolean;
}

function DetailBody(p: BodyProps) {
  const { service, kind, navigate: navigation } = p;
  const { colors, radius, isDark } = useTheme();
  const topInset = useSafeAreaInsets().top;
  const [pastHero, setPastHero] = useState(false);
  const agency = service.agency;
  const stay = kind === 'stay';
  const pkg = kind === 'package';
  const place = locationLine(service, true);
  const map = mapsUrl(service);
  const amenities = (service.amenities ?? []).map(amenityDef);
  const shownAmenities = p.amenitiesOpen ? amenities : amenities.slice(0, AMENITY_PREVIEW);
  const rules = (service.houseRules ?? '').split('\n').map(l => l.trim()).filter(Boolean);
  const hasFacts = !!(service.maxGuests || service.bedrooms || service.beds || service.bathrooms);
  const unit = priceUnitLabel(service.priceType);

  const { checkIn, checkOut, guests } = p.routeDates;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const datesValid =
    stay &&
    !!checkIn &&
    !!checkOut &&
    !validateStayRequest({ service: { maxGuests: service.maxGuests, minNights: p.minNights, maxNights: p.maxNights }, checkIn, checkOut, guests: guests ?? 1, today: todayISO() });
  const total = datesValid ? quoteStay(service, nights).total : pkg ? packageTotal(service, guests ?? 1) : null;

  const params = { serviceId: service.id, slug: service.slug, checkIn, checkOut, guests };
  const onBook = () => {
    if (datesValid) {
      navigation.navigate('BookingReview', { serviceId: service.id, slug: service.slug, checkIn, checkOut, guests: guests ?? 1 });
    } else {
      navigation.navigate('DateGuests', params);
    }
  };
  const bookLabel = stay ? (datesValid ? 'Request to book' : 'Check dates') : pkg ? 'Choose trip details' : 'Request to book';

  const openGallery = (index: number) => navigation.navigate('Gallery', { images: p.photos, index, title: service.title });

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle={pastHero ? (isDark ? 'light-content' : 'dark-content') : 'light-content'} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
        scrollEventThrottle={32}
        onScroll={e => {
          const past = e.nativeEvent.contentOffset.y > p.heroHeight - 56 - topInset;
          if (past !== pastHero) setPastHero(past);
        }}>
        <View style={{ width: '100%', maxWidth: p.columnWidth, alignSelf: 'center' }}>
          <View>
            <PhotoCarousel photos={p.photos} width={p.columnWidth} height={p.heroHeight} title={service.title} onOpen={openGallery} />
          </View>

          <View style={{ paddingHorizontal: p.gutter, paddingTop: 16 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {service.isFeatured ? <Badge label="Featured" tone="action" /> : null}
              {service.propertyType ? (
                <Badge label={PROPERTY_TYPE_LABEL[service.propertyType]} tone="info" />
              ) : service.category ? (
                <Badge label={service.category.name} tone="info" />
              ) : null}
            </View>
            <Text variant="title" accessibilityRole="header">
              {service.title}
            </Text>
            <View style={{ gap: 6, marginTop: 8 }}>
              {place ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <MapPin size={16} color={colors.primary} />
                  <Text variant="bodySmall" weight="semibold" style={{ flex: 1 }}>
                    {place}
                  </Text>
                </View>
              ) : null}
              {service.totalReviews > 0 ? (
                <RatingStars value={service.rating} count={service.totalReviews} size={16} />
              ) : (
                <Text variant="caption" color="textMuted">
                  No reviews yet
                </Text>
              )}
              {service.duration ? (
                <Text variant="bodySmall" color="textMuted">
                  {service.duration} {service.durationUnit ?? 'days'}
                </Text>
              ) : null}
            </View>

            {hasFacts ? (
              <View
                accessibilityLabel="Key facts"
                style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 10, marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.border }}>
                {service.maxGuests ? <Fact Icon={Users} label={plural(service.maxGuests, 'guest')} /> : null}
                {service.bedrooms ? <Fact Icon={BedDouble} label={plural(service.bedrooms, 'bedroom')} /> : null}
                {service.beds ? <Fact Icon={Bed} label={plural(service.beds, 'bed')} /> : null}
                {service.bathrooms ? <Fact Icon={Bath} label={plural(service.bathrooms, 'bathroom')} /> : null}
              </View>
            ) : null}

            {agency ? (
              <Pressable
                onPress={() => navigation.navigate('AgencyProfile', { slug: agency.slug })}
                accessibilityLabel={`Hosted by ${agency.name}${agency.isVerified ? ', verified' : ''}. View host profile`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 14,
                  marginTop: 16,
                  borderRadius: radius.xl,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}>
                <Avatar name={agency.name} uri={agency.logo} size={48} />
                <View style={{ flex: 1 }}>
                  <Text variant="caption" color="textMuted">
                    Hosted by
                  </Text>
                  <Text variant="subheading" weight="bold" numberOfLines={1}>
                    {agency.name}
                  </Text>
                  {agency.isVerified ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <BadgeCheck size={14} color={colors.primary} />
                      <Text variant="caption" color="primary" weight="semibold">
                        Verified host
                      </Text>
                    </View>
                  ) : null}
                </View>
                <ChevronRight size={20} color={colors.textSubtle} />
              </Pressable>
            ) : null}

            <DetailSection title={stay ? 'About this place' : pkg ? 'About this trip' : 'About this listing'}>
              <Text variant="body" numberOfLines={p.descOpen ? undefined : 6}>
                {service.description}
              </Text>
              {service.description.length > 280 ? (
                <Pressable
                  onPress={p.onToggleDesc}
                  accessibilityLabel={p.descOpen ? 'Show less description' : 'Read the full description'}
                  style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
                  <Text variant="label" color="primary" weight="bold">
                    {p.descOpen ? 'Show less' : 'Read more'}
                  </Text>
                </Pressable>
              ) : null}
            </DetailSection>

            {stay && amenities.length > 0 ? (
              <DetailSection title="What this place offers">
                <View>
                  {shownAmenities.map(({ key, label, Icon }) => (
                    <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 44 }} accessible accessibilityLabel={label}>
                      <Icon size={22} color={colors.primary} />
                      <Text variant="body">{label}</Text>
                    </View>
                  ))}
                </View>
                {amenities.length > AMENITY_PREVIEW ? (
                  <Button
                    title={p.amenitiesOpen ? 'Show fewer' : `Show all ${amenities.length} amenities`}
                    variant="secondary"
                    size="sm"
                    onPress={p.onToggleAmenities}
                  />
                ) : null}
              </DetailSection>
            ) : null}

            {!stay && service.features && service.features.length > 0 ? (
              <DetailSection title="What's included">
                <View style={{ gap: 10 }}>
                  {service.features.map((f, i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: colors.successSoft, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                        <Check size={14} color={colors.success} strokeWidth={3} />
                      </View>
                      <Text variant="bodySmall" style={{ flex: 1 }}>
                        {f}
                      </Text>
                    </View>
                  ))}
                </View>
              </DetailSection>
            ) : null}

            {pkg && service.requirements && service.requirements.length > 0 ? (
              <DetailSection title="Good to know">
                <View style={{ gap: 8 }}>
                  {service.requirements.map((r, i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                      <Text variant="bodySmall" color="textMuted">
                        {'•'}
                      </Text>
                      <Text variant="bodySmall" style={{ flex: 1 }}>
                        {r}
                      </Text>
                    </View>
                  ))}
                </View>
              </DetailSection>
            ) : null}

            {service.address || service.city || map ? (
              <DetailSection title="Where it is">
                <Text variant="body">{[service.address, service.area, service.city, service.country].filter(Boolean).join(', ')}</Text>
                {map ? (
                  <Button
                    title="Open in Maps"
                    variant="secondary"
                    size="sm"
                    icon={ExternalLink}
                    onPress={() => Linking.openURL(map).catch(() => undefined)}
                    accessibilityHint="Opens your maps app"
                  />
                ) : null}
              </DetailSection>
            ) : null}

            {stay && (service.checkInTime || service.checkOutTime || p.minNights > 1 || p.maxNights) ? (
              <DetailSection title="Check-in and check-out">
                <View style={{ gap: 12 }}>
                  {service.checkInTime ? <TimeRow Icon={LogIn} label="Check-in from" value={formatClock(service.checkInTime)} /> : null}
                  {service.checkOutTime ? <TimeRow Icon={LogOut} label="Check-out by" value={formatClock(service.checkOutTime)} /> : null}
                  {p.minNights > 1 ? <TimeRow Icon={CalendarDays} label="Minimum stay" value={plural(p.minNights, 'night')} /> : null}
                  {p.maxNights ? <TimeRow Icon={CalendarDays} label="Maximum stay" value={plural(p.maxNights, 'night')} /> : null}
                </View>
              </DetailSection>
            ) : null}

            {rules.length > 0 ? (
              <DetailSection title="House rules">
                <View style={{ gap: 8 }}>
                  {rules.map((r, i) => (
                    <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
                      <Text variant="bodySmall" color="textMuted">
                        {'•'}
                      </Text>
                      <Text variant="bodySmall" style={{ flex: 1 }}>
                        {r}
                      </Text>
                    </View>
                  ))}
                </View>
              </DetailSection>
            ) : null}

            {service.cancellationPolicy ? (
              <DetailSection title={`Cancellation: ${CANCELLATION_LABEL[service.cancellationPolicy]}`}>
                <Text variant="bodySmall">{CANCELLATION_TEXT[service.cancellationPolicy]}</Text>
                <Text variant="caption" color="textMuted">
                  {CANCELLATION_NOTE}
                </Text>
              </DetailSection>
            ) : null}

            {stay ? (
              <DetailSection title="Availability">
                <Text variant="bodySmall" color="textMuted">
                  See which nights are free before you choose dates.
                </Text>
                <Button
                  title="View availability calendar"
                  variant="secondary"
                  icon={CalendarDays}
                  onPress={() =>
                    navigation.navigate('AvailabilityCalendar', {
                      serviceId: service.id,
                      slug: service.slug,
                      checkIn,
                      checkOut,
                      minNights: p.minNights,
                      maxNights: p.maxNights,
                    })
                  }
                />
              </DetailSection>
            ) : null}

            <DetailSection title={p.reviewTotal > 0 ? `Reviews (${p.reviewTotal})` : 'Reviews'} last>
              {p.reviewsLoading ? (
                <View style={{ gap: 12 }}>
                  <Skeleton height={64} />
                  <Skeleton height={64} />
                </View>
              ) : p.reviewsError ? (
                <ErrorState error={p.reviewsError} title="Reviews did not load" onRetry={p.retryReviews} style={{ paddingVertical: 12 }} />
              ) : p.reviewList.length === 0 ? (
                <Text variant="bodySmall" color="textMuted">
                  No reviews yet. Guests can review after their stay.
                </Text>
              ) : (
                <View style={{ gap: 18 }}>
                  {p.reviewList.slice(0, p.reviewCount).map((r, i) => (
                    <View key={r.id} style={{ gap: 18 }}>
                      {i > 0 ? <Divider /> : null}
                      <ReviewItem review={r} onReport={p.isOwnReview(r) ? undefined : () => p.onReportReview(r)} />
                    </View>
                  ))}
                  {p.reviewCount < p.reviewList.length ? (
                    <Button title="Show more reviews" variant="secondary" size="sm" onPress={p.onMoreReviews} />
                  ) : null}
                </View>
              )}
            </DetailSection>
          </View>
        </View>
      </ScrollView>
      {pastHero ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: topInset + 56, backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border }}
        />
      ) : null}
      {p.overlayButtons}
      <StickyFooterBar>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View
            style={{ flex: 1 }}
            accessible
            accessibilityLabel={total != null ? `Total ${formatCurrency(total, service.currency)}` : `${formatCurrency(service.price, service.currency)} ${unit}`}>
            <Text variant="heading" weight="extrabold" numberOfLines={1}>
              {formatCurrency(total ?? service.price, service.currency)}
            </Text>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {datesValid ? `total for ${plural(nights, 'night')}` : pkg && total != null ? `total for ${plural(guests ?? 1, 'person', 'people')}` : unit}
            </Text>
          </View>
          <Button title={bookLabel} size="lg" onPress={onBook} haptic="light" />
        </View>
      </StickyFooterBar>
    </View>
  );
}

function TimeRow({ Icon, label, value }: { Icon: LucideIcon; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View accessible accessibilityLabel={`${label} ${value}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Icon size={20} color={colors.primary} />
      <View>
        <Text variant="caption" color="textMuted">
          {label}
        </Text>
        <Text variant="label" weight="bold">
          {value}
        </Text>
      </View>
    </View>
  );
}

import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MapPin } from 'lucide-react-native';
import type { ServiceSummary } from '../../hooks/useFavourites';
import { spokenCurrency } from '../../lib/format';
import { PROPERTY_TYPE_LABEL, locationLine, priceUnitLabel } from '../../lib/stay';
import type { RootStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme';
import type { Service } from '../../types';
import { Badge, Pressable, PriceText, RatingStars, Text } from '../ui';
import { FavouriteButton } from './FavouriteButton';
import { ServiceImage } from './ServiceImage';

export type ServiceCardVariant = 'list' | 'grid' | 'compact';

export interface ServiceCardProps {
  service: Service | ServiceSummary;
  /** `list` full-width result card, `grid` tablet column card, `compact` fixed-width card for horizontal rails. */
  variant?: ServiceCardVariant;
  /** Replaces the default "open the listing" navigation. */
  onPress?: () => void;
  /** Hide the heart (for example on the favourites screen if it adds its own control). */
  hideFavourite?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const COMPACT_CARD_WIDTH = 252;

/** Listing card used across Explore, Search, Agency profile and Favourites. */
export function ServiceCard({ service, variant = 'list', onPress, hideFavourite, style }: ServiceCardProps) {
  const { colors, radius, shadows } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const compact = variant === 'compact';
  const place = locationLine(service);
  const featured = 'isFeatured' in service && service.isFeatured;
  const typeLabel = service.propertyType ? PROPERTY_TYPE_LABEL[service.propertyType] : null;
  const unit = priceUnitLabel(service.priceType);
  const reviews = service.totalReviews ?? 0;

  const label = [
    service.title,
    typeLabel,
    place,
    reviews > 0 ? `rated ${Number(service.rating).toFixed(1)} from ${reviews} ${reviews === 1 ? 'review' : 'reviews'}` : 'no reviews yet',
    `${spokenCurrency(service.price, service.currency)} ${unit}`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.xl,
          ...shadows.card,
          borderWidth: 1,
          borderColor: colors.border,
          width: compact ? COMPACT_CARD_WIDTH : undefined,
        },
        style,
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Opens the listing"
        onPress={onPress ?? (() => navigation.navigate('ServiceDetail', { slug: service.slug }))}
        style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
        <ServiceImage
          uri={service.thumbnail}
          style={{ width: '100%', aspectRatio: compact || variant === 'grid' ? 4 / 3 : 16 / 10 }}
        />
        <View style={{ padding: compact ? 12 : 16, gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {typeLabel ? <Badge label={typeLabel} tone="info" size="sm" /> : null}
            {featured ? <Badge label="Featured" tone="action" size="sm" /> : null}
          </View>
          <Text variant={compact ? 'label' : 'subheading'} weight="bold" numberOfLines={2}>
            {service.title}
          </Text>
          {place ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <MapPin size={14} color={colors.textMuted} />
              <Text variant="caption" color="textMuted" numberOfLines={1} style={{ flex: 1 }}>
                {place}
              </Text>
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, marginTop: 2 }}>
            <PriceText amount={service.price} currency={service.currency} unit={unit} variant={compact ? 'label' : 'subheading'} color="text" style={{ flex: 1 }} />
            {reviews > 0 ? <RatingStars value={Number(service.rating)} count={reviews} compact size={14} /> : null}
          </View>
        </View>
      </Pressable>
      {hideFavourite ? null : <FavouriteButton service={service} style={{ position: 'absolute', top: 8, right: 8 }} />}
    </View>
  );
}

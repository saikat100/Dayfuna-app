import React from 'react';
import { Switch, View } from 'react-native';
import { CalendarDays, Pencil, Star } from 'lucide-react-native';
import { formatCurrency } from '../../lib/format';
import { listingFacts } from '../../lib/host';
import { PROPERTY_TYPE_LABEL, priceUnitLabel, locationLine } from '../../lib/stay';
import { useTheme } from '../../theme';
import type { Service } from '../../types';
import { Badge, Card, Pressable, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

export interface HostListingCardProps {
  service: Service;
  busy?: boolean;
  onEdit: () => void;
  onAvailability: () => void;
  onToggleActive: (next: boolean) => void;
}

/** One listing in the host list: photo, status, price, rating, bookings, active switch and quick actions. */
export function HostListingCard({ service, busy, onEdit, onAvailability, onToggleActive }: HostListingCardProps) {
  const { colors } = useTheme();
  const where = locationLine(service);
  const facts = listingFacts(service);
  const stay = service.propertyType && service.propertyType !== 'TRAVEL_PACKAGE';
  const rated = service.totalReviews > 0;
  return (
    <Card padding={0} variant="elevated">
      <Pressable
        onPress={onEdit}
        accessibilityLabel={`${service.title}, ${service.isActive ? 'live' : 'paused'}. Edit listing`}
        style={{ flexDirection: 'row', gap: 12, padding: 12 }}>
        <ServiceImage uri={service.thumbnail} style={{ width: 96, height: 96, borderRadius: 12 }} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="subheading" numberOfLines={2}>
            {service.title}
          </Text>
          {where ? (
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {service.propertyType ? `${PROPERTY_TYPE_LABEL[service.propertyType]} · ` : ''}
              {where}
            </Text>
          ) : null}
          {facts ? (
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {facts}
            </Text>
          ) : null}
          <Text variant="label" weight="bold">
            {formatCurrency(service.price, service.currency)}{' '}
            <Text variant="caption" color="textMuted">
              {priceUnitLabel(service.priceType)}
            </Text>
          </Text>
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingBottom: 8, flexWrap: 'wrap' }}>
        <Badge label={service.isActive ? 'Live' : 'Paused'} tone={service.isActive ? 'success' : 'neutral'} size="sm" />
        {rated ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} accessible accessibilityLabel={`Rated ${service.rating} from ${service.totalReviews} reviews`}>
            <Star size={14} color={colors.action} fill={colors.action} />
            <Text variant="caption" weight="semibold">
              {Number(service.rating).toFixed(1)} ({service.totalReviews})
            </Text>
          </View>
        ) : (
          <Text variant="caption" color="textMuted">
            No reviews yet
          </Text>
        )}
        <Text variant="caption" color="textMuted">
          {service.totalBookings} {service.totalBookings === 1 ? 'booking' : 'bookings'}
        </Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingLeft: 8,
          paddingRight: 12,
          minHeight: 56,
          paddingVertical: 4,
        }}>
        <Pressable
          onPress={onEdit}
          accessibilityLabel={`Edit ${service.title}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 8 }}>
          <Pencil size={18} color={colors.primary} />
          <Text variant="label" color="primary" weight="bold">
            Edit
          </Text>
        </Pressable>
        {stay ? (
          <Pressable
            onPress={onAvailability}
            accessibilityLabel={`Availability for ${service.title}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 8 }}>
            <CalendarDays size={18} color={colors.primary} />
            <Text variant="label" color="primary" weight="bold">
              Calendar
            </Text>
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }} />
        <Switch
          value={service.isActive}
          disabled={busy}
          onValueChange={onToggleActive}
          accessibilityLabel={`${service.title} is ${service.isActive ? 'live' : 'paused'}`}
          accessibilityHint={service.isActive ? 'Double tap to pause this listing' : 'Double tap to make this listing live'}
          trackColor={{ true: colors.primary, false: colors.borderStrong }}
          thumbColor={colors.surface}
          ios_backgroundColor={colors.borderStrong}
        />
      </View>
    </Card>
  );
}

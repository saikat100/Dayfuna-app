import React from 'react';
import { Switch, View } from 'react-native';
import { CalendarDays, Pencil, Star } from 'lucide-react-native';
import { formatCurrency } from '../../lib/format';
import { listingFacts, listingState, PAUSED_BY_DAYFUNA } from '../../lib/host';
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
  /** Shown with the "Paused by Dayfuna" note. */
  onContactSupport?: () => void;
}

/** One listing in the host list: photo, status, price, rating, bookings, active switch and quick actions. */
export function HostListingCard({ service, busy, onEdit, onAvailability, onToggleActive, onContactSupport }: HostListingCardProps) {
  const { colors } = useTheme();
  const where = locationLine(service);
  const facts = listingFacts(service);
  const stay = service.propertyType && service.propertyType !== 'TRAVEL_PACKAGE';
  const rated = service.totalReviews > 0;
  const state = listingState(service);
  return (
    <Card padding={0} variant="elevated">
      <Pressable
        onPress={onEdit}
        accessibilityLabel={`${service.title}, ${state.label.toLowerCase()}. Edit listing`}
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
        <Badge label={state.label} tone={state.live ? 'success' : state.pausedByDayfuna ? 'warning' : 'neutral'} size="sm" />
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
      {state.pausedByDayfuna ? (
        <View style={{ paddingHorizontal: 12, paddingBottom: 8, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }} accessibilityRole="alert">
          <Text variant="caption" color="textMuted">
            {PAUSED_BY_DAYFUNA}
          </Text>
          {onContactSupport ? (
            <Pressable onPress={onContactSupport} accessibilityRole="link" accessibilityLabel="Contact support" style={{ minHeight: 44, justifyContent: 'center' }}>
              <Text variant="caption" color="primary" weight="bold">
                Contact support
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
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
          disabled={busy || state.pausedByDayfuna}
          onValueChange={onToggleActive}
          accessibilityLabel={`${service.title} is ${state.label.toLowerCase()}`}
          accessibilityHint={state.pausedByDayfuna ? 'Dayfuna paused this listing. Contact support to resume it' : service.isActive ? 'Double tap to pause this listing' : 'Double tap to make this listing live'}
          trackColor={{ true: colors.primary, false: colors.borderStrong }}
          thumbColor={colors.surface}
          ios_backgroundColor={colors.borderStrong}
        />
      </View>
    </Card>
  );
}

import React from 'react';
import { View } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { locationLine } from '../../lib/stay';
import { useTheme } from '../../theme';
import type { Service } from '../../types';
import { RatingStars, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

/** Thumbnail + title + place: the "what am I booking" strip at the top of each booking step. */
export function ServiceMini({ service }: { service: Pick<Service, 'title' | 'thumbnail' | 'area' | 'city' | 'rating' | 'totalReviews'> }) {
  const { colors, radius } = useTheme();
  const place = locationLine(service);
  return (
    <View
      accessible
      accessibilityLabel={`${service.title}${place ? `, ${place}` : ''}`}
      style={{
        flexDirection: 'row',
        gap: 12,
        padding: 12,
        borderRadius: radius.xl,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
      }}>
      <ServiceImage uri={service.thumbnail} style={{ width: 76, height: 76, borderRadius: radius.lg }} />
      <View style={{ flex: 1, justifyContent: 'center', gap: 4 }}>
        <Text variant="subheading" weight="bold" numberOfLines={2}>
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
        {service.totalReviews > 0 ? <RatingStars value={service.rating} count={service.totalReviews} compact size={14} /> : null}
      </View>
    </View>
  );
}

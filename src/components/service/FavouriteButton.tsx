import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useFavourites, type ServiceSummary } from '../../hooks/useFavourites';
import { haptic } from '../../lib/haptics';
import { useTheme } from '../../theme';
import type { Service } from '../../types';
import { Pressable } from '../ui';

export interface FavouriteButtonProps {
  service: ServiceSummary | Service;
  /** `overlay` sits on a photo (white disc); `plain` on a surface. */
  variant?: 'overlay' | 'plain';
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Heart toggle backed by the on-device favourites store. Meets the 44/48 touch target. */
export function FavouriteButton({ service, variant = 'overlay', size = 20, style }: FavouriteButtonProps) {
  const { colors, minTouch, shadows } = useTheme();
  const { isFavourite, toggle } = useFavourites();
  const saved = isFavourite(service.id);
  const box = Math.max(minTouch, 40);
  return (
    <Pressable
      accessibilityRole="togglebutton"
      accessibilityLabel={saved ? `Remove ${service.title} from favourites` : `Save ${service.title} to favourites`}
      accessibilityState={{ selected: saved }}
      hitSlop={4}
      onPress={() => {
        toggle(service);
        haptic(saved ? 'light' : 'success');
      }}
      style={[
        {
          width: box,
          height: box,
          borderRadius: box / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: variant === 'overlay' ? colors.surface : 'transparent',
        },
        variant === 'overlay' ? shadows.card : null,
        StyleSheet.flatten(style),
      ]}>
      <Heart size={size} color={saved ? colors.accent : colors.text} fill={saved ? colors.accent : 'transparent'} strokeWidth={2} />
    </Pressable>
  );
}

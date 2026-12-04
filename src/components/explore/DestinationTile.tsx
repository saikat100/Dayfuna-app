import React from 'react';
import { View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { plural } from '../../lib/format';
import type { Destination } from '../../hooks/useDestinations';
import { palette, useTheme } from '../../theme';
import { Pressable, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

const SCRIM = palette.scales.teal[950];

/** City tile: a listing photo there, the city name and how many places. */
export function DestinationTile({
  destination,
  onPress,
  size = 148,
}: {
  destination: Destination;
  onPress: () => void;
  size?: number;
}) {
  const { radius } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={destination.total === null ? destination.city : `${destination.city}, ${plural(destination.total, 'place')}`}
      accessibilityHint="Shows stays in this city"
      style={{
        width: size,
        height: size * 1.2,
        borderRadius: radius.xl,
        overflow: 'hidden',
      }}
    >
      <ServiceImage
        uri={destination.thumbnail}
        style={{ width: size, height: size * 1.2 }}
      />
      <LinearGradient
        colors={[`${SCRIM}00`, `${SCRIM}E6`]}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 0 }}
      />
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          top: 0,
          justifyContent: 'flex-end',
          padding: 12,
        }}
      >
        <View>
          <Text
            variant="subheading"
            weight="extrabold"
            style={{ color: palette.paper }}
            numberOfLines={2}
          >
            {destination.city}
          </Text>
          {destination.total !== null ? (
            <Text variant="caption" style={{ color: palette.paper }}>
              {plural(destination.total, 'place')}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

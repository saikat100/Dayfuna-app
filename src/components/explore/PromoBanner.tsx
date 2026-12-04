import React from 'react';
import { View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { palette, useTheme } from '../../theme';
import type { Banner } from '../../types';
import { Pressable, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

const SCRIM = palette.scales.teal[950];

/** Banner from `/banners/active`: photo with a teal scrim so the white title always reads. */
export function PromoBanner({
  banner,
  width,
  height,
  onPress,
}: {
  banner: Banner;
  width: number;
  height: number;
  onPress?: () => void;
}) {
  const { radius } = useTheme();
  const content = (
    <View
      style={{ width, height, borderRadius: radius.xl, overflow: 'hidden' }}
    >
      <ServiceImage uri={banner.image} style={{ width, height }} />
      <LinearGradient
        colors={[`${SCRIM}00`, `${SCRIM}E6`]}
        start={{ x: 0.5, y: 0.2 }}
        end={{ x: 0.5, y: 1 }}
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
          padding: 16,
          gap: 4,
        }}
      >
        <Text
          variant="heading"
          color="textInverse"
          weight="extrabold"
          style={{ color: palette.paper }}
          numberOfLines={2}
        >
          {banner.title}
        </Text>
        {banner.subtitle ? (
          <Text
            variant="bodySmall"
            numberOfLines={2}
            style={{ color: palette.paper }}
          >
            {banner.subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`${banner.title}${
        banner.subtitle ? `. ${banner.subtitle}` : ''
      }`}
      style={{ borderRadius: radius.xl }}
    >
      {content}
    </Pressable>
  );
}

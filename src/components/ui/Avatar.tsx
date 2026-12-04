import React, { useState } from 'react';
import { Image, View, type StyleProp, type ViewStyle } from 'react-native';
import { getInitials } from '../../lib/utils';
import { useTheme } from '../../theme';
import { Text } from './Text';

export interface AvatarProps {
  name?: string | null;
  uri?: string | null;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

/** Round avatar with an initials fallback (missing or failed image). */
export function Avatar({ name, uri, size = 44, style }: AvatarProps) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const showImage = !!uri && !failed;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={name ? `${name}, avatar` : 'Avatar'}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.primarySoft,
        },
        style,
      ]}>
      {showImage ? (
        <Image source={{ uri }} style={{ width: size, height: size }} onError={() => setFailed(true)} />
      ) : (
        <Text variant="label" color="textOnPrimarySoft" weight="bold" maxScale={1.1} style={{ fontSize: Math.max(11, size * 0.36), lineHeight: size * 0.5 }}>
          {getInitials(name)}
        </Text>
      )}
    </View>
  );
}

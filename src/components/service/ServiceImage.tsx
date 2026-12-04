import React, { useState } from 'react';
import { Image, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import { ImageOff } from 'lucide-react-native';
import { useTheme } from '../../theme';

export interface ServiceImageProps {
  uri?: string | null;
  /** Describes the photo for screen readers; omit for decorative thumbnails. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  resizeMode?: 'cover' | 'contain';
}

/** Remote photo on a sunken tint, with a calm icon when the URL is missing or fails. */
export function ServiceImage({ uri, accessibilityLabel, style, imageStyle, resizeMode = 'cover' }: ServiceImageProps) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const showImage = !!uri && !failed;
  return (
    <View
      style={[{ backgroundColor: colors.surfaceSunken, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}
      accessible={!!accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
      accessibilityLabel={accessibilityLabel}>
      {showImage ? (
        <Image
          source={{ uri: uri as string }}
          resizeMode={resizeMode}
          onError={() => setFailed(true)}
          // Absolute fill: a percentage height under a stretched parent would otherwise let the photo's intrinsic size drive the layout (tall cards on tablets).
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }, imageStyle]}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <ImageOff size={28} color={colors.textSubtle} strokeWidth={1.5} />
      )}
    </View>
  );
}

import React, { useCallback, useState } from 'react';
import { FlatList, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useTheme } from '../../theme';
import { Pressable, Text } from '../ui';
import { ServiceImage } from '../service/ServiceImage';

export interface PhotoCarouselProps {
  photos: string[];
  width: number;
  height: number;
  title: string;
  onOpen: (index: number) => void;
}

/** Paged photo strip with a counter chip. Tapping a photo opens the full-screen gallery. */
export function PhotoCarousel({ photos, width, height, title, onOpen }: PhotoCarouselProps) {
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);
  const onEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width)),
    [width],
  );
  if (photos.length === 0) {
    return <ServiceImage uri={null} style={{ width, height }} />;
  }
  return (
    <View style={{ width, height }}>
      <FlatList
        data={photos}
        keyExtractor={(u, i) => `${i}-${u}`}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onEnd}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        initialNumToRender={1}
        windowSize={3}
        renderItem={({ item, index: i }) => (
          <Pressable
            noFeedback
            accessibilityLabel={`${title}, photo ${i + 1} of ${photos.length}`}
            accessibilityHint="Opens the photo gallery"
            onPress={() => onOpen(i)}>
            <ServiceImage uri={item} style={{ width, height }} />
          </Pressable>
        )}
      />
      {photos.length > 1 ? (
        <View
          accessible
          accessibilityLabel={`Photo ${index + 1} of ${photos.length}`}
          style={{ position: 'absolute', right: 12, bottom: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 14, backgroundColor: colors.overlay }}>
          <Text variant="caption" color="textInverse" weight="semibold" maxScale={1.2}>
            {index + 1} / {photos.length}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

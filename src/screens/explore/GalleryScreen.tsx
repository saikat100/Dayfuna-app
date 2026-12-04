import React, { useCallback, useRef, useState } from 'react';
import { FlatList, StatusBar, View, type NativeScrollEvent, type NativeSyntheticEvent, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { ZoomableImage } from '../../components/explore/ZoomableImage';
import { IconButton, Text } from '../../components/ui';
import type { RootStackScreenProps } from '../../navigation/types';
import { darkTheme } from '../../theme';

// The viewer is always dark (like a photo app), whatever the system appearance.
const VIEWER_BG = darkTheme.colors.surfaceSunken;
const VIEWER_CHIP = darkTheme.colors.overlay;

/** Full-screen photo viewer: swipe between photos, pinch or double tap to zoom. Always dark, like a photo app. */
export function GalleryScreen({ navigation, route }: RootStackScreenProps<'Gallery'>) {
  const { images, index = 0, title } = route.params;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [current, setCurrent] = useState(Math.min(Math.max(index, 0), Math.max(images.length - 1, 0)));
  const [paging, setPaging] = useState(true);
  const listRef = useRef<FlatList<string>>(null);

  const onScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const i = Math.round(e.nativeEvent.contentOffset.x / width);
      setCurrent(Math.min(Math.max(i, 0), images.length - 1));
    },
    [width, images.length],
  );

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: VIEWER_BG }}>
      <StatusBar barStyle="light-content" />
      <FlatList
        ref={listRef}
        data={images}
        keyExtractor={(u, i) => `${i}-${u}`}
        horizontal
        pagingEnabled
        scrollEnabled={paging}
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={current}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        onMomentumScrollEnd={onScrollEnd}
        windowSize={3}
        initialNumToRender={1}
        renderItem={({ item, index: i }) => (
          <ZoomableImage
            uri={item}
            width={width}
            height={height}
            accessibilityLabel={`Photo ${i + 1} of ${images.length}${title ? `, ${title}` : ''}`}
            onZoomChange={z => setPaging(!z)}
          />
        )}
      />
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          paddingTop: insets.top + 8,
          paddingHorizontal: 12,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <IconButton icon={X} variant="solid" accessibilityLabel="Close photos" onPress={() => navigation.goBack()} style={{ backgroundColor: VIEWER_CHIP }} iconColor="textInverse" />
        <View
          accessible
          accessibilityLabel={`Photo ${current + 1} of ${images.length}`}
          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: VIEWER_CHIP }}>
          <Text variant="label" color="textInverse">
            {current + 1} / {images.length}
          </Text>
        </View>
      </View>
    </GestureHandlerRootView>
  );
}

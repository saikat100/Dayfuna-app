import React, { useCallback, useRef, useState } from 'react';
import { Animated, Image, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import { ImageOff } from 'lucide-react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { darkTheme } from '../../theme';

const MAX_SCALE = 4;
const DOUBLE_TAP_SCALE = 2.5;

export interface ZoomableImageProps {
  uri: string;
  width: number;
  height: number;
  accessibilityLabel: string;
  /** Called when the image crosses between fitted and zoomed (the pager stops scrolling while zoomed). */
  onZoomChange?: (zoomed: boolean) => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Photo with pinch to zoom, drag to pan while zoomed, and double tap to zoom
 * in/out. Built on gesture-handler (JS thread) + core Animated, so it works the
 * same on iOS and Android with no extra native module.
 */
export function ZoomableImage({ uri, width, height, accessibilityLabel, onZoomChange }: ZoomableImageProps) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const s = useRef({ scale: 1, startScale: 1, x: 0, y: 0, startX: 0, startY: 0 }).current;
  const [zoomed, setZoomed] = useState(false);
  const [failed, setFailed] = useState(false);

  const setZoomState = useCallback(
    (z: boolean) => {
      setZoomed(prev => {
        if (prev !== z) onZoomChange?.(z);
        return z;
      });
    },
    [onZoomChange],
  );

  const bounds = () => ({ mx: (width * (s.scale - 1)) / 2, my: (height * (s.scale - 1)) / 2 });

  const apply = (animated: boolean) => {
    const targets = [
      Animated.timing(scale, { toValue: s.scale, duration: animated && !reduced ? 180 : 0, useNativeDriver: true }),
      Animated.timing(tx, { toValue: s.x, duration: animated && !reduced ? 180 : 0, useNativeDriver: true }),
      Animated.timing(ty, { toValue: s.y, duration: animated && !reduced ? 180 : 0, useNativeDriver: true }),
    ];
    Animated.parallel(targets).start();
  };

  const settle = () => {
    if (s.scale < 1.05) {
      s.scale = 1;
      s.x = 0;
      s.y = 0;
      apply(true);
      setZoomState(false);
      return;
    }
    const { mx, my } = bounds();
    s.x = clamp(s.x, -mx, mx);
    s.y = clamp(s.y, -my, my);
    apply(true);
    setZoomState(true);
  };

  const pinch = usePinchGesture({
    runOnJS: true,
    disableReanimated: true,
    onActivate: () => {
      s.startScale = s.scale;
    },
    onUpdate: e => {
      s.scale = clamp(s.startScale * e.scale, 0.8, MAX_SCALE);
      scale.setValue(s.scale);
    },
    onDeactivate: () => {
      s.startScale = s.scale;
      settle();
    },
  });

  const pan = usePanGesture({
    runOnJS: true,
    disableReanimated: true,
    enabled: zoomed,
    minPointers: 1,
    maxPointers: 2,
    onActivate: () => {
      s.startX = s.x;
      s.startY = s.y;
    },
    onUpdate: e => {
      const { mx, my } = bounds();
      // A little rubber-band past the edge feels natural; settle() snaps it back.
      s.x = clamp(s.startX + e.translationX, -mx - 40, mx + 40);
      s.y = clamp(s.startY + e.translationY, -my - 40, my + 40);
      tx.setValue(s.x);
      ty.setValue(s.y);
    },
    onDeactivate: () => settle(),
  });

  const doubleTap = useTapGesture({
    runOnJS: true,
    disableReanimated: true,
    numberOfTaps: 2,
    onDeactivate: e => {
      if (e.canceled) return;
      if (s.scale > 1.05) {
        s.scale = 1;
        s.x = 0;
        s.y = 0;
        apply(true);
        setZoomState(false);
      } else {
        s.scale = DOUBLE_TAP_SCALE;
        s.x = 0;
        s.y = 0;
        apply(true);
        setZoomState(true);
      }
    },
  });

  const gesture = useSimultaneousGestures(pinch, pan, doubleTap);

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint="Double tap to zoom"
        style={{ width, height, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {failed ? (
          <ImageOff size={40} color={darkTheme.colors.text} />
        ) : (
          <Animated.View style={{ width, height, transform: [{ translateX: tx }, { translateY: ty }, { scale }] }}>
            <Image source={{ uri }} resizeMode="contain" onError={() => setFailed(true)} style={{ width, height }} accessibilityIgnoresInvertColors />
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
}

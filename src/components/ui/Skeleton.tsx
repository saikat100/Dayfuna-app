import React, { useEffect, useRef } from 'react';
import { Animated, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

/** Placeholder block that pulses (static when reduce-motion is on). Hidden from screen readers. */
export function Skeleton({ width = '100%', height = 16, radius = 8, style }: SkeletonProps) {
  const { colors } = useTheme();
  const reduced = useReducedMotion();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reduced) {
      opacity.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.45, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduced, opacity]);

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width, height, borderRadius: radius, backgroundColor: colors.skeleton, opacity }, style]}
    />
  );
}

/** A listing-card shaped skeleton: photo plus three text lines. Repeat it while a list loads. */
export function CardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors, radius } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="Loading"
      style={[{ borderRadius: radius.xl, backgroundColor: colors.surface, overflow: 'hidden' }, style]}>
      <Skeleton height={180} radius={0} />
      <View style={{ padding: 16, gap: 10 }}>
        <Skeleton height={18} width="75%" />
        <Skeleton height={14} width="50%" />
        <Skeleton height={14} width="35%" />
      </View>
    </View>
  );
}

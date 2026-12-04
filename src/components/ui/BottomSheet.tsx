import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Pressable as RNPressable,
  ScrollView,
  View,
  useWindowDimensions,
} from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Heading; also the spoken name of the dialog. */
  title?: string;
  children?: React.ReactNode;
  /** Wrap children in a ScrollView (default true). Set false when children manage their own scrolling. */
  scroll?: boolean;
  /** Pinned under the content (apply / done buttons). */
  footer?: React.ReactNode;
  /** Max height as a fraction of the window. Default 0.9. */
  maxHeightRatio?: number;
}

const CLOSE_DISTANCE = 100;
const CLOSE_VELOCITY = 900;

/**
 * Modal bottom sheet. Drag the handle down, tap the backdrop, press the close
 * button or the Android back button to dismiss. Keyboard-safe, centred and
 * width-capped on tablets, and honours reduce-motion.
 */
export function BottomSheet({
  visible,
  onClose,
  title,
  children,
  scroll = true,
  footer,
  maxHeightRatio = 0.9,
}: BottomSheetProps) {
  const { colors, radius, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const reduced = useReducedMotion();
  const translateY = useRef(new Animated.Value(height)).current;
  const backdrop = useRef(new Animated.Value(0)).current;
  const [rendered, setRendered] = useState(visible);

  const animate = useCallback(
    (open: boolean, done?: () => void) => {
      const duration = reduced ? 0 : open ? 260 : 200;
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: open ? 0 : height,
          duration,
          easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdrop, { toValue: open ? 1 : 0, duration, useNativeDriver: true }),
      ]).start(done);
    },
    [height, reduced, translateY, backdrop],
  );

  useEffect(() => {
    if (visible) {
      setRendered(true);
      translateY.setValue(height);
      animate(true);
    } else if (rendered) {
      animate(false, () => setRendered(false));
    }
    // `rendered` is intentionally read, not a trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const pan = usePanGesture({
    runOnJS: true,
    disableReanimated: true,
    activeOffsetY: 8,
    onUpdate: e => {
      translateY.setValue(Math.max(0, e.translationY));
    },
    onDeactivate: e => {
      if (e.translationY > CLOSE_DISTANCE || e.velocityY > CLOSE_VELOCITY) {
        onClose();
      } else {
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true, bounciness: 0 }).start();
      }
    },
  });

  if (!rendered) return null;

  const sheetWidth = Math.min(width, 560);
  const body = scroll ? (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} bounces={false}>
      <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>{children}</View>
    </ScrollView>
  ) : (
    <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>{children}</View>
  );

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Animated.View style={{ ...absoluteFill, backgroundColor: colors.overlay, opacity: backdrop }}>
          <RNPressable accessibilityRole="button" accessibilityLabel="Close" style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>
        <KeyboardAvoidingView behavior="padding" style={{ flex: 1, justifyContent: 'flex-end' }} pointerEvents="box-none">
          <Animated.View
            accessibilityViewIsModal
            accessibilityLabel={title}
            style={{
              width: sheetWidth,
              maxHeight: height * maxHeightRatio,
              alignSelf: 'center',
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius['3xl'],
              borderTopRightRadius: radius['3xl'],
              paddingBottom: Math.max(insets.bottom, 12),
              transform: [{ translateY }],
              ...shadows.modal,
            }}>
            <GestureDetector gesture={pan}>
              <View collapsable={false}>
                <View style={{ alignItems: 'center', paddingTop: 10, paddingBottom: 6 }}>
                  <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong }} />
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, minHeight: 48 }}>
                  <Text variant="heading" style={{ flex: 1 }} accessibilityRole="header">
                    {title ?? ''}
                  </Text>
                  <IconButton icon={X} accessibilityLabel="Close" onPress={onClose} />
                </View>
              </View>
            </GestureDetector>
            {body}
            {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 4 }}>{footer}</View> : null}
          </Animated.View>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const absoluteFill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

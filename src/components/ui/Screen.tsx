import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { HeaderShownContext } from '@react-navigation/elements';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useResponsive } from '../../hooks/useBreakpoint';
import { useTheme, type ColorToken } from '../../theme';

export interface ScreenProps {
  children?: React.ReactNode;
  /** Wrap children in a vertical ScrollView. Default false (use for FlatList screens). */
  scroll?: boolean;
  /** Apply the standard horizontal gutter (16 phone / 24 tablet). Default true. */
  padded?: boolean;
  /** Extra top padding below the safe area (when there is no native header). */
  topPadding?: number;
  /** Safe-area edges. Default: all four, minus `top` when a navigation header is showing (iOS 26 reports the full status-bar inset even under a native header, which left a ~60pt gap). */
  edges?: Edge[];
  /** Keep content above the keyboard. Default true for scroll screens. */
  keyboard?: boolean;
  /** Pull-to-refresh (scroll screens). */
  onRefresh?: () => void;
  refreshing?: boolean;
  /** Pinned below the content, above the home indicator. Use `StickyFooterBar`. */
  footer?: React.ReactNode;
  /** Background token. Default `background` (warm paper / deep teal). */
  background?: ColorToken;
  /** Caps content width on tablets (720) and centres it. Default true. */
  constrain?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle' | 'refreshControl'>;
  testID?: string;
}

const DEFAULT_EDGES: Edge[] = ['top', 'left', 'right', 'bottom'];
const HEADER_EDGES: Edge[] = ['left', 'right', 'bottom'];

/**
 * Base for every screen: safe area, status-bar style for the theme, optional
 * scrolling with keyboard avoidance and pull-to-refresh, a pinned footer slot,
 * and a centred max-width column on tablets.
 */
export function Screen({
  children,
  scroll = false,
  padded = true,
  topPadding = 0,
  edges: edgesProp,
  keyboard,
  onRefresh,
  refreshing = false,
  footer,
  background = 'background',
  constrain = true,
  style,
  contentContainerStyle,
  scrollProps,
  testID,
}: ScreenProps) {
  const { colors, isDark } = useTheme();
  const { gutter, contentWidth, isTablet } = useResponsive();
  const headerShown = React.useContext(HeaderShownContext);
  const edges = edgesProp ?? (headerShown ? HEADER_EDGES : DEFAULT_EDGES);
  const useKeyboard = keyboard ?? scroll;
  // With a footer, the footer pads for the bottom inset itself.
  const safeEdges = footer ? edges.filter(e => e !== 'bottom') : edges;

  const column: ViewStyle = {
    width: '100%',
    maxWidth: constrain && isTablet ? contentWidth : undefined,
    alignSelf: 'center',
    paddingHorizontal: padded ? gutter : 0,
    paddingTop: topPadding,
  };

  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      contentInsetAdjustmentBehavior="never"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        ) : undefined
      }
      contentContainerStyle={[{ flexGrow: 1, paddingBottom: 24 }, contentContainerStyle]}
      {...scrollProps}>
      <View style={column}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, column, contentContainerStyle]}>{children}</View>
  );

  const inner = (
    <>
      <View style={{ flex: 1 }}>{body}</View>
      {footer}
    </>
  );

  return (
    <SafeAreaView testID={testID} edges={safeEdges} style={[{ flex: 1, backgroundColor: colors[background] }, style]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      {useKeyboard ? (
        // Android runs edge-to-edge (no window resize), so both platforms need explicit padding.
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          {inner}
        </KeyboardAvoidingView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

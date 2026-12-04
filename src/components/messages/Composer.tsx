import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SendHorizontal } from 'lucide-react-native';
import { useResponsive } from '../../hooks/useBreakpoint';
import { fonts, typeScale, useTheme } from '../../theme';
import { Pressable } from '../ui';

export const MAX_MESSAGE_LENGTH = 2000;

export interface ComposerProps {
  value: string;
  onChangeText: (t: string) => void;
  onSend: () => void;
  /** Blocks typing and sending (a blocked conversation). */
  disabled?: boolean;
  placeholder?: string;
}

/** Message input pinned under the thread. Grows to 5 lines; clears the home indicator only while the keyboard is closed. */
export function Composer({ value, onChangeText, onSend, disabled, placeholder = 'Write a message' }: ComposerProps) {
  const { colors, radius, minTouch } = useTheme();
  const insets = useSafeAreaInsets();
  const { contentWidth } = useResponsive();
  const [kbOpen, setKbOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setKbOpen(true));
    const hide = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKbOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  const canSend = value.trim().length > 0 && !disabled;
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        paddingTop: 8,
        paddingHorizontal: 12,
        paddingBottom: kbOpen ? 8 : Math.max(insets.bottom, 8),
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, width: '100%', maxWidth: contentWidth, alignSelf: 'center' }}>
        <TextInput
          accessibilityLabel="Message"
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          editable={!disabled}
          accessibilityState={{ disabled: !!disabled }}
          placeholderTextColor={colors.textSubtle}
          multiline
          maxLength={MAX_MESSAGE_LENGTH}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          allowFontScaling
          maxFontSizeMultiplier={1.3}
          style={{
            flex: 1,
            minHeight: minTouch,
            maxHeight: 120,
            paddingHorizontal: 16,
            paddingTop: Platform.OS === 'ios' ? 12 : 10,
            paddingBottom: Platform.OS === 'ios' ? 12 : 10,
            borderRadius: radius['2xl'],
            backgroundColor: colors.surfaceSunken,
            color: colors.text,
            fontFamily: fonts.body,
            fontSize: typeScale.body.fontSize,
          }}
        />
        <Pressable
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !canSend }}
          disabled={!canSend}
          haptic="light"
          onPress={onSend}
          style={{
            width: minTouch,
            height: minTouch,
            borderRadius: minTouch / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: canSend ? colors.action : colors.surfaceSunken,
          }}>
          <SendHorizontal size={22} color={canSend ? colors.textOnAction : colors.textSubtle} />
        </Pressable>
      </View>
    </View>
  );
}

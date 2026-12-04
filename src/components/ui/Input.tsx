import React, { forwardRef, useCallback, useState } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';
import { Eye, EyeOff, type LucideIcon } from 'lucide-react-native';
import { fonts, typeScale, useTheme } from '../../theme';
import { IconButton } from './IconButton';
import { Text } from './Text';

export interface InputProps extends Omit<TextInputProps, 'style'> {
  /** Always-visible label above the field (also the accessibility label). */
  label: string;
  /** Error message; turns the border vermilion and is announced. */
  error?: string | null;
  /** Helper line under the field when there is no error. */
  hint?: string;
  /** Leading icon. */
  icon?: LucideIcon;
  /** Adds a show/hide toggle and sets `secureTextEntry`. */
  password?: boolean;
  /** Content on the right (unit text, clear button). */
  right?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /** Used by TextArea. */
  multilineHeight?: number;
}

export type TextInputHandle = React.ComponentRef<typeof TextInput>;

export const Input = forwardRef<TextInputHandle, InputProps>(function InputField(
  { label, error, hint, icon: Icon, password, right, containerStyle, multilineHeight, onFocus, onBlur, editable = true, ...rest },
  ref,
) {
  const { colors, radius, minTouch } = useTheme();
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);

  const handleFocus = useCallback<NonNullable<TextInputProps['onFocus']>>(
    e => {
      setFocused(true);
      onFocus?.(e);
    },
    [onFocus],
  );
  const handleBlur = useCallback<NonNullable<TextInputProps['onBlur']>>(
    e => {
      setFocused(false);
      onBlur?.(e);
    },
    [onBlur],
  );

  const borderColor = error ? colors.danger : focused ? colors.primary : colors.borderStrong;
  const helper = error ?? hint;

  return (
    <View style={containerStyle}>
      <Text variant="label" color={error ? 'danger' : 'text'} style={styles.label}>
        {label}
      </Text>
      <View
        style={[
          styles.field,
          {
            minHeight: Math.max(52, minTouch),
            borderColor,
            borderWidth: focused || error ? 2 : 1.5,
            borderRadius: radius.lg,
            backgroundColor: editable ? colors.surface : colors.surfaceMuted,
            alignItems: multilineHeight ? 'flex-start' : 'center',
          },
        ]}>
        {Icon ? <Icon size={20} color={colors.textSubtle} style={multilineHeight ? styles.iconTop : undefined} /> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={helper}
          editable={editable}
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.primary}
          cursorColor={colors.primary}
          secureTextEntry={password ? hidden : rest.secureTextEntry}
          autoCapitalize={password ? 'none' : rest.autoCapitalize}
          autoCorrect={password ? false : rest.autoCorrect}
          allowFontScaling
          maxFontSizeMultiplier={1.4}
          onFocus={handleFocus}
          onBlur={handleBlur}
          style={[
            styles.input,
            {
              color: colors.text,
              fontFamily: fonts.body,
              fontSize: typeScale.body.fontSize,
              minHeight: multilineHeight,
              textAlignVertical: multilineHeight ? 'top' : 'center',
            },
          ]}
          {...rest}
        />
        {password ? (
          <IconButton
            icon={hidden ? Eye : EyeOff}
            size={20}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(h => !h)}
            style={styles.toggle}
          />
        ) : (
          right
        )}
      </View>
      {helper ? (
        <Text
          variant="caption"
          color={error ? 'danger' : 'textMuted'}
          style={styles.helper}
          accessibilityLiveRegion={error ? 'polite' : 'none'}>
          {helper}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: { marginBottom: 6 },
  field: { flexDirection: 'row', paddingHorizontal: 14, gap: 10 },
  input: { flex: 1, paddingVertical: 12, paddingHorizontal: 0 },
  iconTop: { marginTop: 14 },
  toggle: { marginRight: -10 },
  helper: { marginTop: 6 },
});

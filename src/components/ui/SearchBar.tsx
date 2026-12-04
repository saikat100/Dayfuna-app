import React from 'react';
import { TextInput, View, type StyleProp, type ViewStyle } from 'react-native';
import { Search, X } from 'lucide-react-native';
import { fonts, typeScale, useTheme } from '../../theme';
import { IconButton } from './IconButton';
import { Pressable } from './Pressable';
import { Text } from './Text';

export interface SearchBarProps {
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  /** Renders a tappable fake field (home screen) that opens the search screen. */
  onPressField?: () => void;
  autoFocus?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function SearchBar({
  value = '',
  onChangeText,
  onSubmit,
  placeholder = 'Search stays and trips',
  onPressField,
  autoFocus,
  style,
}: SearchBarProps) {
  const { colors, radius, shadows } = useTheme();
  const box: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  };
  if (onPressField) {
    return (
      <Pressable accessibilityRole="search" accessibilityLabel={placeholder} onPress={onPressField} style={[box, style]}>
        <Search size={20} color={colors.primary} />
        <Text variant="body" color="textSubtle" numberOfLines={1}>
          {placeholder}
        </Text>
      </Pressable>
    );
  }
  return (
    <View style={[box, style]}>
      <Search size={20} color={colors.primary} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        returnKeyType="search"
        autoFocus={autoFocus}
        autoCorrect={false}
        selectionColor={colors.primary}
        maxFontSizeMultiplier={1.4}
        style={{ flex: 1, color: colors.text, fontFamily: fonts.body, fontSize: typeScale.body.fontSize, paddingVertical: 12 }}
      />
      {value ? <IconButton icon={X} size={18} accessibilityLabel="Clear search" onPress={() => onChangeText?.('')} style={{ marginRight: -10 }} /> : null}
    </View>
  );
}

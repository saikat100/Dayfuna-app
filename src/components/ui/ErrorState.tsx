import React from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { TriangleAlert, WifiOff } from 'lucide-react-native';
import { toApiError } from '../../api/errors';
import { useTheme } from '../../theme';
import { Button } from './Button';
import { Text } from './Text';

export interface ErrorStateProps {
  /** Anything thrown by the API layer; the message and offline/404 flavour are derived from it. */
  error?: unknown;
  /** Overrides the derived message. */
  message?: string;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Full-area error with a retry button. Network errors get an offline icon and wording. */
export function ErrorState({ error, message, title, onRetry, retryLabel = 'Try again', style }: ErrorStateProps) {
  const { colors } = useTheme();
  const api = error ? toApiError(error) : null;
  const offline = !!api?.isNetwork;
  const Icon = offline ? WifiOff : TriangleAlert;
  const heading = title ?? (offline ? 'You are offline' : api?.isNotFound ? 'Not found' : 'Something went wrong');
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[{ alignItems: 'center', paddingHorizontal: 32, paddingVertical: 48, gap: 12 }, style]}>
      <View
        style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={32} color={colors.danger} strokeWidth={1.75} />
      </View>
      <Text variant="heading" align="center" accessibilityRole="header">
        {heading}
      </Text>
      <Text variant="body" color="textMuted" align="center">
        {message ?? api?.message ?? 'Try again in a moment.'}
      </Text>
      {onRetry ? <Button title={retryLabel} variant="secondary" onPress={onRetry} style={{ marginTop: 8, alignSelf: 'center' }} /> : null}
    </View>
  );
}

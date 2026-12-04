import { Platform } from 'react-native';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

export type HapticKind = 'selection' | 'light' | 'medium' | 'success' | 'warning' | 'error';

const MAP = {
  selection: 'selection',
  light: 'impactLight',
  medium: 'impactMedium',
  success: 'notificationSuccess',
  warning: 'notificationWarning',
  error: 'notificationError',
} as const;

/** Sparing, best-effort haptics. Never throws and never blocks. */
export function haptic(kind: HapticKind = 'light'): void {
  try {
    ReactNativeHapticFeedback.trigger(MAP[kind], {
      enableVibrateFallback: Platform.OS === 'android',
      ignoreAndroidSystemSettings: false,
    });
  } catch {
    // ignore
  }
}

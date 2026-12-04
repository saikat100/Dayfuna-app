import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react-native';
import { haptic } from '../../lib/haptics';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useTheme } from '../../theme';
import { Pressable } from './Pressable';
import { Text } from './Text';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastOptions {
  type?: ToastType;
  /** Optional single action ("Undo", "View"). */
  action?: { label: string; onPress: () => void };
  /** Milliseconds on screen. Default 3500 (5000 with an action). */
  duration?: number;
}

interface ToastApi {
  show: (message: string, options?: ToastOptions) => void;
  success: (message: string, options?: Omit<ToastOptions, 'type'>) => void;
  error: (message: string, options?: Omit<ToastOptions, 'type'>) => void;
  info: (message: string, options?: Omit<ToastOptions, 'type'>) => void;
}

interface ActiveToast extends ToastOptions {
  id: number;
  message: string;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICONS: Record<ToastType, LucideIcon> = { success: CircleCheck, error: CircleAlert, info: Info };

/** Snackbar shown at the top, under the status bar. Mounted once in App.tsx. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const counter = useRef(0);

  const show = useCallback((message: string, options: ToastOptions = {}) => {
    counter.current += 1;
    setToast({ id: counter.current, message, ...options });
    AccessibilityInfo.announceForAccessibility(message);
    if (options.type === 'error') haptic('error');
    else if (options.type === 'success') haptic('success');
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (m, o) => show(m, { ...o, type: 'success' }),
      error: (m, o) => show(m, { ...o, type: 'error' }),
      info: (m, o) => show(m, { ...o, type: 'info' }),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? <ToastView key={toast.id} toast={toast} onDone={() => setToast(t => (t?.id === toast.id ? null : t))} /> : null}
    </ToastContext.Provider>
  );
}

function ToastView({ toast, onDone }: { toast: ActiveToast; onDone: () => void }) {
  const { colors, radius, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const anim = useRef(new Animated.Value(0)).current;
  const type = toast.type ?? 'info';
  const Icon = ICONS[type];
  const accent = type === 'success' ? colors.success : type === 'error' ? colors.danger : colors.info;

  useEffect(() => {
    const duration = toast.duration ?? (toast.action ? 5000 : 3500);
    Animated.timing(anim, { toValue: 1, duration: reduced ? 0 : 220, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(anim, { toValue: 0, duration: reduced ? 0 : 180, useNativeDriver: true }).start(onDone);
    }, duration);
    return () => clearTimeout(timer);
  }, [anim, onDone, reduced, toast.action, toast.duration]);

  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        top: insets.top + 8,
        left: 16,
        right: 16,
        alignItems: 'center',
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
      }}>
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          maxWidth: 520,
          width: '100%',
          paddingVertical: 12,
          paddingLeft: 14,
          paddingRight: toast.action ? 6 : 14,
          borderRadius: radius.lg,
          backgroundColor: colors.text,
          ...shadows.elevated,
        }}>
        <Icon size={20} color={accent === colors.text ? colors.background : accent} />
        <Text variant="bodySmall" style={{ flex: 1, color: colors.background }}>
          {toast.message}
        </Text>
        {toast.action ? (
          <Pressable
            accessibilityLabel={toast.action.label}
            onPress={() => {
              toast.action?.onPress();
              onDone();
            }}
            style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
            <Text variant="label" weight="bold" style={{ color: colors.action }}>
              {toast.action.label}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

/** `const toast = useToast(); toast.success('Booking requested')` */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

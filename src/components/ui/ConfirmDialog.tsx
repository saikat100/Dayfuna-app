import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Modal, Pressable as RNPressable, View } from 'react-native';
import { useTheme } from '../../theme';
import { Button } from './Button';
import { Text } from './Text';

export interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Vermilion confirm button for destructive actions (cancel booking, delete account). */
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Centred alert-style dialog. Name the action in `confirmLabel` ("Cancel booking"), never "OK". */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Keep it',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { colors, radius, shadows } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onCancel}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.overlay }}>
        <RNPressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss"
          onPress={onCancel}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{
            width: '100%',
            maxWidth: 400,
            padding: 24,
            gap: 8,
            borderRadius: radius['2xl'],
            backgroundColor: colors.surface,
            ...shadows.modal,
          }}>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {message ? (
            <Text variant="body" color="textMuted">
              {message}
            </Text>
          ) : null}
          <View style={{ marginTop: 16, gap: 10 }}>
            <Button
              title={confirmLabel}
              variant={destructive ? 'destructive' : 'primary'}
              loading={loading}
              fullWidth
              onPress={onConfirm}
            />
            <Button title={cancelLabel} variant="ghost" fullWidth disabled={loading} onPress={onCancel} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

// ─── Promise-based API ───────────────────────────────────────────────────────

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

/** Mount once in App.tsx, then `const confirm = useConfirm(); if (await confirm({...})) ...`. */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>(
    opts =>
      new Promise<boolean>(resolve => {
        resolver.current = resolve;
        setOptions(opts);
      }),
    [],
  );

  const settle = useCallback((value: boolean) => {
    resolver.current?.(value);
    resolver.current = null;
    setOptions(null);
  }, []);

  const lastOptions = useRef<ConfirmOptions | null>(null);
  if (options) lastOptions.current = options;
  const shown = options ?? lastOptions.current;
  const value = useMemo(() => confirm, [confirm]);

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        visible={!!options}
        title={shown?.title ?? ''}
        message={shown?.message}
        confirmLabel={shown?.confirmLabel}
        cancelLabel={shown?.cancelLabel}
        destructive={shown?.destructive}
        onConfirm={() => settle(true)}
        onCancel={() => settle(false)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx;
}

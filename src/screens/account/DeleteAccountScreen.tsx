import type { Edge } from 'react-native-safe-area-context';
import React, { useState } from 'react';
import { View } from 'react-native';
import { CommonActions } from '@react-navigation/native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Check, Lock, TriangleAlert } from 'lucide-react-native';
import { z } from 'zod';
import * as userApi from '../../api/user.api';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { mapAuthError } from '../../components/auth/authErrors';
import { Button, Card, Screen, StickyFooterBar, Text, useConfirm, useToast } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { haptic } from '../../lib/haptics';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const schema = z.object({ password: z.string().min(1, 'Enter your password to confirm') });
type Form = z.infer<typeof schema>;

const GONE = ['Your name, email, phone and photo are removed from your account.', 'You are signed out on every device.', 'Hosts: your listings are taken down.'];
const KEPT = ['Past bookings, payments and reviews stay on record for the other person, without your personal details.'];

/** Account deletion (App Store guideline 5.1.1(v)). Asks for the password, explains what happens, then signs out. */
const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function DeleteAccountScreen({ navigation }: RootStackScreenProps<'DeleteAccount'>) {
  const { logout, isHost } = useAuth();
  const { colors } = useTheme();
  const confirm = useConfirm();
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const { control, handleSubmit, setError, formState } = useForm<Form>({ resolver: zodResolver(schema), defaultValues: { password: '' } });

  const submitForm = handleSubmit(async v => {
    setFormError(null);
    setBlocked(false);
    const ok = await confirm({
      title: 'Delete your account?',
      message: 'This is permanent and cannot be undone.',
      confirmLabel: 'Delete my account',
      cancelLabel: 'Keep my account',
      destructive: true,
    });
    if (!ok) return;
    try {
      await userApi.deleteAccount(v.password);
      haptic('success');
      navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Tabs', params: { screen: 'Explore' } }] }));
      await logout();
      toast.success('Your account was deleted');
    } catch (e) {
      haptic('error');
      const failure = mapAuthError(e, 'delete', ['password']);
      Object.entries(failure.fields).forEach(([name, message]) => setError(name as keyof Form, { message }));
      const status = (e as { status?: number }).status;
      if (status === 409) setBlocked(true);
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  const bullet = (text: string, key: string) => (
    <View key={key} style={{ flexDirection: 'row', gap: 10 }}>
      <Check size={18} color={colors.textMuted} style={{ marginTop: 2 }} />
      <Text variant="bodySmall" style={{ flex: 1 }}>
        {text}
      </Text>
    </View>
  );

  return (
    <Screen edges={PUSHED_EDGES}
      scroll
      topPadding={16}
      footer={
        <StickyFooterBar>
          <Button title="Delete my account" variant="destructive" size="lg" fullWidth loading={formState.isSubmitting} onPress={onSubmit} />
        </StickyFooterBar>
      }>
      <View style={{ gap: 20 }}>
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <TriangleAlert size={24} color={colors.danger} />
            <Text variant="heading" accessibilityRole="header" style={{ flex: 1 }}>
              Delete your account
            </Text>
          </View>
          <Text variant="body" color="textMuted">
            This permanently removes your Dayfuna account. It cannot be undone.
          </Text>
        </View>

        <Card variant="outlined">
          <View style={{ gap: 10 }}>
            <Text variant="label">What happens</Text>
            {GONE.filter(t => isHost || !t.startsWith('Hosts')).map((t, i) => bullet(t, `g${i}`))}
            {KEPT.map((t, i) => bullet(t, `k${i}`))}
          </View>
        </Card>

        <Text variant="bodySmall" color="textMuted">
          You cannot delete your account while you have active bookings. Cancel them or wait until they end first.
        </Text>

        <FormAlert message={formError} />
        {blocked ? (
          <Button title="View my bookings" variant="secondary" onPress={() => navigation.navigate('Tabs', { screen: isHost ? 'HostBookings' : 'Trips' })} />
        ) : null}

        <FormField
          control={control}
          name="password"
          label="Confirm with your password"
          icon={Lock}
          password
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={onSubmit}
          onChangeValue={() => setFormError(null)}
        />
      </View>
    </Screen>
  );
}

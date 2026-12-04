import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { CircleCheck, KeyRound, Lock } from 'lucide-react-native';
import * as authApi from '../../api/auth.api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { PasswordChecklist } from '../../components/auth/PasswordChecklist';
import { mapAuthError } from '../../components/auth/authErrors';
import { resetPasswordSchema, type ResetPasswordForm } from '../../components/auth/schemas';
import { Button, EmptyState, type TextInputHandle } from '../../components/ui';
import { haptic } from '../../lib/haptics';
import type { RootStackScreenProps } from '../../navigation/types';

/** Opened from the email link `dayfuna://reset-password?token=...`; the code can also be pasted by hand. */
export function ResetPasswordScreen({ navigation, route }: RootStackScreenProps<'ResetPassword'>) {
  const linkToken = route.params?.token;
  const passwordRef = useRef<TextInputHandle>(null);
  const confirmRef = useRef<TextInputHandle>(null);
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: linkToken ?? '', password: '', confirmPassword: '' },
  });
  const password = useWatch({ control, name: 'password' });

  const submitForm = handleSubmit(async values => {
    setFormError(null);
    try {
      await authApi.resetPassword(values.token.trim(), values.password);
      haptic('success');
      setDone(true);
    } catch (e) {
      haptic('error');
      const failure = mapAuthError(e, 'reset', ['token', 'password']);
      Object.entries(failure.fields).forEach(([name, message]) => setError(name as keyof ResetPasswordForm, { message }));
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  if (done) {
    return (
      <AuthLayout title="Password updated" logo={false}>
        <EmptyState icon={CircleCheck} title="All set" message="Your password was changed. Sign in with your new password." style={{ paddingVertical: 8 }} />
        <Button title="Sign in" size="lg" fullWidth onPress={() => navigation.navigate('Login')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle={linkToken ? 'Pick a strong password you have not used before.' : 'Paste the reset code from your email, then choose a new password.'}
      footer={<View style={{ alignItems: 'center' }}><Button title="Back to sign in" variant="ghost" style={{ alignSelf: 'center' }} onPress={() => navigation.navigate('Login')} /></View>}>
      <FormAlert message={formError} />
      {linkToken ? null : (
        <FormField
          control={control}
          name="token"
          label="Reset code"
          icon={KeyRound}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => passwordRef.current?.focus()}
          onChangeValue={() => setFormError(null)}
        />
      )}
      <FormField
        control={control}
        name="password"
        label="New password"
        icon={Lock}
        password
        inputRef={passwordRef}
        autoComplete="new-password"
        textContentType="newPassword"
        passwordRules="minlength: 8; required: upper; required: digit;"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => confirmRef.current?.focus()}
        onChangeValue={() => setFormError(null)}
      />
      <PasswordChecklist value={password} />
      <FormField
        control={control}
        name="confirmPassword"
        label="Confirm new password"
        icon={Lock}
        password
        inputRef={confirmRef}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        onChangeValue={() => setFormError(null)}
      />
      <Button title="Update password" size="lg" fullWidth loading={formState.isSubmitting} onPress={onSubmit} />
    </AuthLayout>
  );
}

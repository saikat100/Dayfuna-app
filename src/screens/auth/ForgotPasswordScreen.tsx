import React, { useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Mail, MailCheck } from 'lucide-react-native';
import * as authApi from '../../api/auth.api';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { mapAuthError } from '../../components/auth/authErrors';
import { forgotPasswordSchema, type ForgotPasswordForm } from '../../components/auth/schemas';
import { Button, EmptyState } from '../../components/ui';
import type { RootStackScreenProps } from '../../navigation/types';

export function ForgotPasswordScreen({ navigation }: RootStackScreenProps<'ForgotPassword'>) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const submitForm = handleSubmit(async values => {
    setFormError(null);
    const email = values.email.trim().toLowerCase();
    try {
      await authApi.forgotPassword(email);
      setSentTo(email);
    } catch (e) {
      const failure = mapAuthError(e, 'forgot', ['email']);
      if (failure.fields.email) setError('email', { message: failure.fields.email });
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  if (sentTo) {
    return (
      <AuthLayout title="Check your email" logo={false}>
        <EmptyState
          icon={MailCheck}
          title="Reset link sent"
          message={`If an account exists for ${sentTo}, we have sent a link to reset your password. It can take a few minutes to arrive.`}
          style={{ paddingVertical: 8 }}
        />
        <Button title="Back to sign in" size="lg" fullWidth onPress={() => navigation.navigate('Login')} />
        <Button title="Use a different email" variant="ghost" fullWidth onPress={() => setSentTo(null)} />
        <Button title="I have a reset code" variant="ghost" fullWidth onPress={() => navigation.navigate('ResetPassword')} />
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter the email you signed up with and we will send you a link to choose a new password."
      footer={<View style={{ alignItems: 'center' }}><Button title="Back to sign in" variant="ghost" style={{ alignSelf: 'center' }} onPress={() => navigation.goBack()} /></View>}>
      <FormAlert message={formError} />
      <FormField
        control={control}
        name="email"
        label="Email"
        icon={Mail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="send"
        onSubmitEditing={onSubmit}
        onChangeValue={() => setFormError(null)}
      />
      <Button title="Send reset link" size="lg" fullWidth loading={formState.isSubmitting} onPress={onSubmit} />
    </AuthLayout>
  );
}

import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Lock, Mail } from 'lucide-react-native';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { mapAuthError } from '../../components/auth/authErrors';
import { loginSchema, type LoginForm } from '../../components/auth/schemas';
import { Button, Pressable, Text, type TextInputHandle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { haptic } from '../../lib/haptics';
import type { RootStackScreenProps } from '../../navigation/types';

export function LoginScreen({ navigation, route }: RootStackScreenProps<'Login'>) {
  const { login } = useAuth();
  const passwordRef = useRef<TextInputHandle>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submitForm = handleSubmit(async values => {
    setFormError(null);
    try {
      await login(values.email.trim().toLowerCase(), values.password);
      haptic('success');
      // The auth modal group unmounts on success and reveals the screen underneath.
    } catch (e) {
      haptic('error');
      const failure = mapAuthError(e, 'login', ['email', 'password']);
      Object.entries(failure.fields).forEach(([name, message]) => setError(name as keyof LoginForm, { message }));
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to see your trips, messages and saved stays."
      footer={
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text variant="body" color="textMuted">
            New to Dayfuna?
          </Text>
          <Button title="Create an account" variant="ghost" style={{ alignSelf: 'center' }} onPress={() => navigation.navigate('Register')} />
        </View>
      }>
      {route.params?.reason ? <FormAlert tone="info" message={route.params.reason} /> : null}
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
        textContentType="username"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => passwordRef.current?.focus()}
        onChangeValue={() => setFormError(null)}
      />
      <FormField
        control={control}
        name="password"
        label="Password"
        icon={Lock}
        password
        inputRef={passwordRef}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
        onChangeValue={() => setFormError(null)}
      />
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Forgot password?"
        onPress={() => navigation.navigate('ForgotPassword')}
        style={{ alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', marginTop: -8 }}>
        <Text variant="label" color="primary" weight="bold">
          Forgot password?
        </Text>
      </Pressable>
      <Button title="Sign in" size="lg" fullWidth loading={formState.isSubmitting} onPress={onSubmit} />
    </AuthLayout>
  );
}

import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Building2, Check, Lock, Mail, Phone, User } from 'lucide-react-native';
import { AuthLayout } from '../../components/auth/AuthLayout';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { PasswordChecklist } from '../../components/auth/PasswordChecklist';
import { RoleCards } from '../../components/auth/RoleCards';
import { mapAuthError } from '../../components/auth/authErrors';
import { registerSchema, type RegisterForm } from '../../components/auth/schemas';
import { Button, Pressable, Text, type TextInputHandle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { haptic } from '../../lib/haptics';
import { COMMUNITY_RULES_SHORT, COMMUNITY_RULES_TITLE } from '../../lib/moderation';
import type { RootStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme';

const FIELDS = ['name', 'email', 'phone', 'password', 'role', 'agencyName'] as const;

export function RegisterScreen({ navigation, route }: RootStackScreenProps<'Register'>) {
  const { register: registerUser } = useAuth();
  const { colors, radius } = useTheme();
  const emailRef = useRef<TextInputHandle>(null);
  const agencyRef = useRef<TextInputHandle>(null);
  const phoneRef = useRef<TextInputHandle>(null);
  const passwordRef = useRef<TextInputHandle>(null);
  const confirmRef = useRef<TextInputHandle>(null);
  const nameRef = useRef<TextInputHandle>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const { control, handleSubmit, setError, formState } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: route.params?.role ?? 'USER',
      name: '',
      agencyName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });
  const role = useWatch({ control, name: 'role' });
  const password = useWatch({ control, name: 'password' });
  const isHost = role === 'AGENCY';

  const submitForm = handleSubmit(async v => {
    setFormError(null);
    try {
      await registerUser({
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        password: v.password,
        role: v.role,
        phone: v.phone.trim() || undefined,
        agencyName: v.role === 'AGENCY' ? v.agencyName.trim() : undefined,
      });
      haptic('success');
    } catch (e) {
      haptic('error');
      const failure = mapAuthError(e, 'register', FIELDS);
      Object.entries(failure.fields).forEach(([name, message]) => setError(name as keyof RegisterForm, { message }));
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  const clear = () => setFormError(null);

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes a minute. Booking requests, messages and trips live in your account."
      footer={
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Text variant="body" color="textMuted">
            Already have an account?
          </Text>
          <Button title="Sign in" variant="ghost" style={{ alignSelf: 'center' }} onPress={() => navigation.navigate('Login')} />
        </View>
      }>
      <Controller control={control} name="role" render={({ field }) => <RoleCards value={field.value} onChange={field.onChange} />} />
      <FormAlert message={formError} />
      {isHost ? (
        <FormField
          control={control}
          name="agencyName"
          label="Host or business name"
          hint="Shown on your listings."
          icon={Building2}
          inputRef={agencyRef}
          autoCapitalize="words"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => nameRef.current?.focus()}
          onChangeValue={clear}
        />
      ) : null}
      <FormField
        control={control}
        name="name"
        label="Your full name"
        icon={User}
        inputRef={nameRef}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => emailRef.current?.focus()}
        onChangeValue={clear}
      />
      <FormField
        control={control}
        name="email"
        label="Email"
        icon={Mail}
        inputRef={emailRef}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="username"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => phoneRef.current?.focus()}
        onChangeValue={clear}
      />
      <FormField
        control={control}
        name="phone"
        label="Phone (optional)"
        hint={isHost ? 'Guests and Dayfuna use it to reach you about bookings.' : 'Hosts may use it to reach you about a booking.'}
        icon={Phone}
        inputRef={phoneRef}
        placeholder="+8801712345678"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => passwordRef.current?.focus()}
        onChangeValue={clear}
      />
      <FormField
        control={control}
        name="password"
        label="Password"
        icon={Lock}
        password
        inputRef={passwordRef}
        autoComplete="new-password"
        textContentType="newPassword"
        passwordRules="minlength: 8; required: upper; required: digit;"
        returnKeyType="next"
        blurOnSubmit={false}
        onSubmitEditing={() => confirmRef.current?.focus()}
        onChangeValue={clear}
      />
      <PasswordChecklist value={password} />
      <FormField
        control={control}
        name="confirmPassword"
        label="Confirm password"
        icon={Lock}
        password
        inputRef={confirmRef}
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="done"
        onChangeValue={clear}
      />
      <View
        accessible
        accessibilityLabel={`${COMMUNITY_RULES_TITLE}. ${COMMUNITY_RULES_SHORT}`}
        style={{ padding: 12, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted, gap: 2 }}>
        <Text variant="label" weight="bold">
          {COMMUNITY_RULES_TITLE}
        </Text>
        <Text variant="bodySmall" color="textMuted">
          {COMMUNITY_RULES_SHORT} You can report content and block people in the app.
        </Text>
      </View>
      <Controller
        control={control}
        name="acceptTerms"
        render={({ field, fieldState }) => (
          <View>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityLabel="By creating an account you agree to the Terms of Service and Privacy Policy, and to follow the community rules"
              accessibilityState={{ checked: field.value }}
              onPress={() => field.onChange(!field.value)}
              style={{ flexDirection: 'row', gap: 12, alignItems: 'center', minHeight: 48 }}>
              <View
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: radius.sm,
                  borderWidth: 2,
                  borderColor: fieldState.error ? colors.danger : field.value ? colors.primary : colors.borderStrong,
                  backgroundColor: field.value ? colors.primary : colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                {field.value ? <Check size={16} color={colors.textOnPrimary} strokeWidth={3} /> : null}
              </View>
              <Text variant="bodySmall" style={{ flex: 1 }}>
                By creating an account you agree to the{' '}
                <Text variant="bodySmall" color="primary" weight="bold" onPress={() => navigation.navigate('LegalPage', { page: 'terms' })} accessibilityRole="link">
                  Terms of Service
                </Text>{' '}
                and{' '}
                <Text variant="bodySmall" color="primary" weight="bold" onPress={() => navigation.navigate('LegalPage', { page: 'privacy' })} accessibilityRole="link">
                  Privacy Policy
                </Text>
                , and to follow the community rules below.
              </Text>
            </Pressable>
            {fieldState.error ? (
              <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
                {fieldState.error.message}
              </Text>
            ) : null}
          </View>
        )}
      />
      <Button title={isHost ? 'Create host account' : 'Create account'} size="lg" fullWidth loading={formState.isSubmitting} onPress={onSubmit} />
    </AuthLayout>
  );
}

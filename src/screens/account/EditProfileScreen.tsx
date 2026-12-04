import type { Edge } from 'react-native-safe-area-context';
import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Phone, User } from 'lucide-react-native';
import * as userApi from '../../api/user.api';
import { FormAlert } from '../../components/auth/FormAlert';
import { FormField } from '../../components/auth/FormField';
import { mapAuthError } from '../../components/auth/authErrors';
import { editProfileSchema, type EditProfileForm } from '../../components/auth/schemas';
import { Avatar, Button, Input, Screen, StickyFooterBar, Text, useToast, type TextInputHandle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { haptic } from '../../lib/haptics';
import type { RootStackScreenProps } from '../../navigation/types';

const PUSHED_EDGES: Edge[] = ['left', 'right', 'bottom'];

export function EditProfileScreen({ navigation }: RootStackScreenProps<'EditProfile'>) {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const phoneRef = useRef<TextInputHandle>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<EditProfileForm>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  });

  const submitForm = handleSubmit(async v => {
    setFormError(null);
    try {
      const updated = await userApi.updateProfile({ name: v.name.trim(), phone: v.phone.trim() });
      updateUser({ name: updated.name, phone: updated.phone });
      haptic('success');
      toast.success('Profile saved');
      navigation.goBack();
    } catch (e) {
      haptic('error');
      const failure = mapAuthError(e, 'profile', ['name', 'phone']);
      Object.entries(failure.fields).forEach(([name, message]) => setError(name as keyof EditProfileForm, { message }));
      setFormError(failure.form ?? null);
    }
  });
  const onSubmit = () => {
    submitForm();
  };

  return (
    <Screen edges={PUSHED_EDGES}
      scroll
      topPadding={16}
      footer={
        <StickyFooterBar>
          <Button title="Save changes" size="lg" fullWidth loading={formState.isSubmitting} disabled={!formState.isDirty} onPress={onSubmit} />
        </StickyFooterBar>
      }>
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
          <Avatar name={user?.name} uri={user?.avatar} size={88} />
        </View>
        <FormAlert message={formError} />
        <FormField
          control={control}
          name="name"
          label="Full name"
          icon={User}
          autoCapitalize="words"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => phoneRef.current?.focus()}
          onChangeValue={() => setFormError(null)}
        />
        <FormField
          control={control}
          name="phone"
          label="Phone"
          hint="Hosts and Dayfuna use it to reach you about a booking."
          icon={Phone}
          inputRef={phoneRef}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          placeholder="+8801712345678"
          returnKeyType="done"
          onChangeValue={() => setFormError(null)}
        />
        <Input label="Email" value={user?.email ?? ''} editable={false} hint="Your email is your sign-in and cannot be changed here." />
        <Text variant="caption" color="textSubtle">
          Profile photos are not available yet.
        </Text>
      </View>
    </Screen>
  );
}

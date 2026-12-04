import React, { useState } from 'react';
import { ActivityIndicator, Linking, View } from 'react-native';
import { Camera, ImagePlus } from 'lucide-react-native';
import { uploadImage } from '../../api/upload.api';
import { errorMessage } from '../../api/errors';
import { useTheme } from '../../theme';
import { ActionMenu } from '../moderation/ActionMenu';
import { pickFromCamera, pickFromLibrary, type PickResult } from '../trips/pickFile';
import { Avatar, Button, Text, useConfirm, useToast } from '../ui';

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

export interface AvatarPickerProps {
  name?: string | null;
  /** Saved avatar URL. */
  uri?: string | null;
  /** Called with the hosted https URL once the upload finished. */
  onUploaded: (url: string) => void;
  /** URL waiting to be saved (shown instead of `uri`). */
  pendingUri?: string | null;
}

/**
 * Profile photo: pick from the library or camera, upload through `/uploads`, then
 * hand the hosted URL to the form (it is saved with `PUT /users/profile`).
 */
export function AvatarPicker({ name, uri, pendingUri, onUploaded }: AvatarPickerProps) {
  const { colors } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const [menu, setMenu] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handle = async (res: PickResult) => {
    if (res.status === 'cancelled') return;
    if (res.status === 'error') {
      if (res.permission) {
        const open = await confirm({ title: 'Allow access', message: res.message, confirmLabel: 'Open Settings', cancelLabel: 'Not now' });
        if (open) Linking.openSettings().catch(() => undefined);
      } else {
        toast.error(res.message);
      }
      return;
    }
    if (res.file.size && res.file.size > MAX_AVATAR_BYTES) {
      toast.error('That photo is over 5 MB. Choose a smaller one.');
      return;
    }
    setUploading(true);
    try {
      onUploaded(await uploadImage(res.file));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}>
      <View>
        <Avatar name={name} uri={pendingUri ?? uri} size={88} />
        {uploading ? (
          <View
            accessible
            accessibilityLabel="Uploading photo"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.overlay }}>
            <ActivityIndicator color={colors.textInverse} />
          </View>
        ) : null}
      </View>
      <Button
        title={uri || pendingUri ? 'Change photo' : 'Add photo'}
        variant="ghost"
        size="sm"
        icon={Camera}
        disabled={uploading}
        onPress={() => setMenu(true)}
        accessibilityHint="Choose a photo from your library or take one"
      />
      {pendingUri ? (
        <Text variant="caption" color="textMuted">
          Save your changes to use this photo.
        </Text>
      ) : null}
      <ActionMenu
        visible={menu}
        onClose={() => setMenu(false)}
        title="Profile photo"
        actions={[
          { key: 'library', label: 'Choose from library', icon: ImagePlus, onPress: async () => handle(await pickFromLibrary()) },
          { key: 'camera', label: 'Take a photo', icon: Camera, onPress: async () => handle(await pickFromCamera()) },
        ]}
      />
    </View>
  );
}

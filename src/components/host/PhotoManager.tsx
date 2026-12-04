import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, PermissionsAndroid, View } from 'react-native';
import { launchCamera, launchImageLibrary, type Asset } from 'react-native-image-picker';
import { Camera, ChevronLeft, ChevronRight, ImagePlus, Star, X } from 'lucide-react-native';
import { uploadImage } from '../../api/upload.api';
import { MAX_LISTING_PHOTOS } from '../../lib/listingForm';
import { errorMessage } from '../../api/client';
import { useTheme } from '../../theme';
import { Button, IconButton, Text, useToast } from '../ui';

const MAX_PHOTOS = MAX_LISTING_PHOTOS;
const MAX_BYTES = 5 * 1024 * 1024;

export interface PhotoManagerProps {
  photos: string[];
  onChange: (next: string[]) => void;
  error?: string | null;
}

/** Moves item `from` to `to` (clamped); returns a new array. */
export function movePhoto<T>(list: T[], from: number, to: number): T[] {
  if (from === to || to < 0 || to >= list.length) return list;
  const next = list.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function fileFrom(a: Asset) {
  const type = a.type && a.type.startsWith('image/') ? a.type : 'image/jpeg';
  const ext = type.split('/')[1] === 'jpeg' ? 'jpg' : type.split('/')[1];
  return { uri: a.uri as string, name: a.fileName ?? `photo-${Date.now()}.${ext}`, type };
}

/**
 * Listing photos: pick from the library or camera, upload each through `/uploads`,
 * reorder (the first photo is the cover) and remove. Reordering uses move buttons,
 * which work with a screen reader and need no drag gesture.
 */
export function PhotoManager({ photos, onChange, error }: PhotoManagerProps) {
  const { colors, radius } = useTheme();
  const toast = useToast();
  const [uploading, setUploading] = useState(0);
  const [failed, setFailed] = useState<Record<string, boolean>>({});

  const addAssets = async (assets: Asset[]) => {
    const room = MAX_PHOTOS - photos.length;
    const todo = assets.filter(a => !!a.uri).slice(0, room);
    if (assets.length > room) toast.info(`You can add up to ${MAX_PHOTOS} photos.`);
    let current = photos;
    for (const a of todo) {
      if (a.fileSize && a.fileSize > MAX_BYTES) {
        toast.error(`${a.fileName ?? 'A photo'} is over 5 MB. Choose a smaller one.`);
        continue;
      }
      setUploading(n => n + 1);
      try {
        const url = await uploadImage(fileFrom(a));
        current = [...current, url];
        onChange(current);
      } catch (e) {
        toast.error(errorMessage(e));
      } finally {
        setUploading(n => n - 1);
      }
    }
  };

  const fromLibrary = async () => {
    const res = await launchImageLibrary({ mediaType: 'photo', selectionLimit: Math.max(1, MAX_PHOTOS - photos.length), quality: 0.8, maxWidth: 2000, maxHeight: 2000 });
    if (res.errorCode) toast.error(res.errorMessage ?? 'Could not open your photos.');
    else if (res.assets) await addAssets(res.assets);
  };

  const fromCamera = async () => {
    if (Platform.OS === 'android') {
      const ok = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (ok !== PermissionsAndroid.RESULTS.GRANTED) {
        toast.error('Allow camera access in Settings to take a photo.');
        return;
      }
    }
    const res = await launchCamera({ mediaType: 'photo', quality: 0.8, maxWidth: 2000, maxHeight: 2000, saveToPhotos: false });
    if (res.errorCode) toast.error(res.errorCode === 'camera_unavailable' ? 'No camera is available on this device.' : res.errorMessage ?? 'Could not open the camera.');
    else if (res.assets) await addAssets(res.assets);
  };

  const remove = (i: number) =>
    Alert.alert('Remove this photo?', 'It will no longer appear on your listing once you save.', [
      { text: 'Keep', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => onChange(photos.filter((_, j) => j !== i)) },
    ]);

  return (
    <View style={{ gap: 12 }}>
      {photos.length === 0 && uploading === 0 ? (
        <View style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: error ? colors.danger : colors.borderStrong, borderRadius: radius.lg, padding: 20, alignItems: 'center', gap: 6 }}>
          <ImagePlus size={28} color={colors.textMuted} />
          <Text variant="label" weight="semibold">
            No photos yet
          </Text>
          <Text variant="caption" color="textMuted" align="center">
            The first photo is the cover guests see in search. Use bright, clear shots.
          </Text>
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {photos.map((uri, i) => (
          <View key={uri} style={{ width: '47%', flexGrow: 1, maxWidth: 260 }}>
            <View style={{ aspectRatio: 4 / 3, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceSunken }}>
              {failed[uri] ? null : (
                <Image
                  source={{ uri }}
                  style={{ width: '100%', height: '100%' }}
                  resizeMode="cover"
                  onError={() => setFailed(f => ({ ...f, [uri]: true }))}
                  accessibilityLabel={`Photo ${i + 1} of ${photos.length}${i === 0 ? ', cover photo' : ''}`}
                  accessibilityIgnoresInvertColors
                />
              )}
              {i === 0 ? (
                <View style={{ position: 'absolute', left: 6, top: 6, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.action, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 3 }}>
                  <Star size={12} color={colors.textOnAction} fill={colors.textOnAction} />
                  <Text variant="caption" color="textOnAction" weight="bold" maxScale={1.1}>
                    Cover
                  </Text>
                </View>
              ) : null}
              <View style={{ position: 'absolute', right: 2, top: 2 }}>
                <IconButton icon={X} variant="solid" size={18} accessibilityLabel={`Remove photo ${i + 1}`} onPress={() => remove(i)} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 4 }}>
              <IconButton icon={ChevronLeft} size={20} accessibilityLabel={`Move photo ${i + 1} earlier`} disabled={i === 0} onPress={() => onChange(movePhoto(photos, i, i - 1))} />
              <IconButton icon={ChevronRight} size={20} accessibilityLabel={`Move photo ${i + 1} later`} disabled={i === photos.length - 1} onPress={() => onChange(movePhoto(photos, i, i + 1))} />
            </View>
          </View>
        ))}
        {uploading > 0 ? (
          <View
            accessible
            accessibilityLabel="Uploading photo"
            style={{ width: '47%', flexGrow: 1, maxWidth: 260, aspectRatio: 4 / 3, borderRadius: radius.lg, backgroundColor: colors.surfaceSunken, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start' }}>
            <ActivityIndicator color={colors.primary} />
            <Text variant="caption" color="textMuted">
              Uploading
            </Text>
          </View>
        ) : null}
      </View>
      {error ? (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <Button title="Choose photos" variant="secondary" size="md" icon={ImagePlus} onPress={fromLibrary} disabled={photos.length >= MAX_PHOTOS} />
        <Button title="Take photo" variant="ghost" size="md" icon={Camera} onPress={fromCamera} disabled={photos.length >= MAX_PHOTOS} />
      </View>
    </View>
  );
}

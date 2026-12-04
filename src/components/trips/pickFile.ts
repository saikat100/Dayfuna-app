import { Platform } from 'react-native';
import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker';
import { launchCamera, launchImageLibrary, type ImagePickerResponse } from 'react-native-image-picker';
import type { PickedFile } from '../../api/upload.shared';

export type PickResult =
  | { status: 'picked'; file: PickedFile & { size?: number | null } }
  | { status: 'cancelled' }
  | { status: 'error'; message: string; permission?: boolean };

const IMAGE_OPTIONS = { mediaType: 'photo', selectionLimit: 1, quality: 0.8, maxWidth: 2200, maxHeight: 2200, includeExtra: false } as const;

function fromImageResponse(res: ImagePickerResponse): PickResult {
  if (res.didCancel) return { status: 'cancelled' };
  if (res.errorCode === 'permission') {
    return { status: 'error', permission: true, message: 'Dayfuna does not have permission. Allow access in Settings and try again.' };
  }
  if (res.errorCode === 'camera_unavailable') return { status: 'error', message: 'No camera is available on this device.' };
  if (res.errorCode || res.errorMessage) return { status: 'error', message: 'Could not read that photo. Try another one.' };
  const asset = res.assets?.[0];
  if (!asset?.uri) return { status: 'cancelled' };
  const type = asset.type ?? 'image/jpeg';
  const ext = type.split('/')[1] ?? 'jpg';
  return { status: 'picked', file: { uri: asset.uri, name: asset.fileName ?? `photo-${Date.now()}.${ext}`, type, size: asset.fileSize ?? null } };
}

/** Photo library (one image). The OS shows its own limited-access picker, so no permission prompt is needed. */
export async function pickFromLibrary(): Promise<PickResult> {
  return fromImageResponse(await launchImageLibrary(IMAGE_OPTIONS));
}

/** Camera (one photo), for ID photos. Asks for camera permission the first time. */
export async function pickFromCamera(): Promise<PickResult> {
  return fromImageResponse(await launchCamera({ ...IMAGE_OPTIONS, saveToPhotos: false, cameraType: 'back' }));
}

/** Files app / Android document picker: PDF, Word and images. */
export async function pickFromFiles(): Promise<PickResult> {
  try {
    const [f] = await pick({
      type: [types.pdf, types.doc, types.docx, types.images],
      allowMultiSelection: false,
      presentationStyle: Platform.OS === 'ios' ? 'pageSheet' : undefined,
    });
    if (f.error) return { status: 'error', message: 'Could not open that file.' };
    return { status: 'picked', file: { uri: f.uri, name: f.name ?? 'document', type: f.type ?? 'application/octet-stream', size: f.size } };
  } catch (e) {
    if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) return { status: 'cancelled' };
    return { status: 'error', message: 'Could not open that file.' };
  }
}

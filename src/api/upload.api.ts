import { request } from './client';
import { UPLOAD_CONFIG, type PickedFile } from './upload.shared';

export type { PickedFile } from './upload.shared';

/** Authenticated image upload (field `image`; JPEG/PNG/WebP/GIF, 5 MB). Returns the hosted URL. */
export const uploadImage = async (file: PickedFile): Promise<string> => {
  const form = new FormData();
  form.append('image', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
  const d = await request<{ url: string }>({ method: 'POST', url: '/uploads', data: form, ...UPLOAD_CONFIG });
  return d.url;
};

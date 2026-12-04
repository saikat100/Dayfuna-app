import { UPLOAD_TIMEOUT_MS } from '../config/env';

/** A local file from image-picker / document-picker. */
export interface PickedFile {
  uri: string;
  name: string;
  /** MIME type, for example `image/jpeg`. */
  type: string;
}

/** Axios config for multipart bodies. RN's FormData accepts `{ uri, name, type }`. */
export const UPLOAD_CONFIG = {
  headers: { 'Content-Type': 'multipart/form-data' },
  timeout: UPLOAD_TIMEOUT_MS,
  transformRequest: (data: unknown) => data,
} as const;

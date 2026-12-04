import { request } from './client';
import { UPLOAD_CONFIG, type PickedFile } from './upload.shared';
import type { BookingDocument } from '../types';

export const getDocumentsByBooking = async (bookingId: number): Promise<BookingDocument[]> => {
  const d = await request<BookingDocument[]>({ method: 'GET', url: `/documents/booking/${bookingId}` });
  return Array.isArray(d) ? d : [];
};

/** Multipart field `document`; PDF/DOC/DOCX/PNG/JPEG, 10 MB max. */
export const uploadBookingDocument = (bookingId: number, file: PickedFile, name?: string) => {
  const form = new FormData();
  form.append('document', { uri: file.uri, name: file.name, type: file.type } as unknown as Blob);
  form.append('name', name ?? file.name);
  return request<BookingDocument>({
    method: 'POST',
    url: `/documents/booking/${bookingId}`,
    data: form,
    ...UPLOAD_CONFIG,
  });
};

export const deleteDocument = (id: number) => request<unknown>({ method: 'DELETE', url: `/documents/${id}` });

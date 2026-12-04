export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const DOCUMENT_TYPES: Record<string, string> = {
  'application/pdf': 'PDF',
  'application/msword': 'DOC',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
  'image/png': 'PNG',
  'image/jpeg': 'JPEG',
};

export const DOCUMENT_HINT = 'PDF, Word, PNG or JPEG, up to 10 MB';

/** Human size: `842 KB`, `2.4 MB`. */
export function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Mirrors the backend upload filter. Returns an error message, or null when the file is acceptable. */
export function validateDocument(file: { type?: string | null; size?: number | null; name?: string | null }): string | null {
  const type = (file.type ?? '').toLowerCase();
  if (!DOCUMENT_TYPES[type]) return `That file type is not supported. Use ${DOCUMENT_HINT}.`;
  if (file.size != null && file.size > MAX_DOCUMENT_BYTES) {
    return `That file is ${formatBytes(file.size)}. The limit is 10 MB.`;
  }
  if (file.size === 0) return 'That file is empty.';
  return null;
}

/** Short label for a stored document type (`application/pdf` -> `PDF`). */
export function documentTypeLabel(fileType?: string | null): string {
  const t = (fileType ?? '').toLowerCase();
  return DOCUMENT_TYPES[t] ?? (t.includes('/') ? t.split('/')[1].toUpperCase() : t.toUpperCase() || 'FILE');
}

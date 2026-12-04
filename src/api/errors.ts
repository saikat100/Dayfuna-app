import axios from 'axios';

export interface FieldError {
  field: string;
  message: string;
}

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'unknown';

/**
 * Every failed request rejects with an ApiError, so screens only ever deal
 * with one shape: `status` (0 when the server was unreachable), a readable
 * `message`, and `fieldErrors` for 422 validation failures.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly kind: ApiErrorKind;
  readonly fieldErrors: FieldError[];

  constructor(message: string, opts: { status?: number; kind?: ApiErrorKind; fieldErrors?: FieldError[] } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = opts.status ?? 0;
    this.kind = opts.kind ?? 'http';
    this.fieldErrors = opts.fieldErrors ?? [];
  }

  get isNetwork(): boolean {
    return this.kind === 'network' || this.kind === 'timeout';
  }

  get isUnauthorized(): boolean {
    return this.status === 401 || this.status === 403;
  }

  get isNotFound(): boolean {
    return this.status === 404;
  }

  get isValidation(): boolean {
    return this.status === 422 || this.fieldErrors.length > 0;
  }

  /** First message for a field (`checkIn`, `password`), or undefined. */
  fieldMessage(field: string): string | undefined {
    return this.fieldErrors.find(e => e.field === field)?.message;
  }
}

interface ErrorBody {
  message?: unknown;
  errors?: unknown;
}

function parseFieldErrors(errors: unknown): FieldError[] {
  if (!Array.isArray(errors)) return [];
  const out: FieldError[] = [];
  for (const e of errors) {
    if (e && typeof e === 'object' && 'message' in e) {
      const { field, message } = e as { field?: unknown; message: unknown };
      if (typeof message === 'string') {
        out.push({ field: typeof field === 'string' ? field : 'root', message });
      }
    }
  }
  return out;
}

export const NETWORK_MESSAGE = 'No connection. Check your internet and try again.';
export const TIMEOUT_MESSAGE = 'The server took too long to respond. Try again.';
export const GENERIC_MESSAGE = 'Something went wrong. Try again.';
const SERVER_MESSAGE = 'Our servers had a problem. Try again in a moment.';

/** Turns anything thrown by axios (or elsewhere) into an ApiError. Idempotent. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError(error)) {
    if (error.response) {
      const status = error.response.status;
      const body = (error.response.data ?? {}) as ErrorBody;
      const fieldErrors = parseFieldErrors(body.errors);
      const serverMessage = typeof body.message === 'string' && body.message.trim() ? body.message : null;
      let message = serverMessage ?? GENERIC_MESSAGE;
      if (status >= 500) message = SERVER_MESSAGE;
      else if (status === 422 && fieldErrors.length > 0) message = fieldErrors[0].message;
      else if (status === 429 && !serverMessage) message = 'Too many attempts. Wait a moment and try again.';
      return new ApiError(message, { status, kind: 'http', fieldErrors });
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return new ApiError(TIMEOUT_MESSAGE, { kind: 'timeout' });
    }
    return new ApiError(NETWORK_MESSAGE, { kind: 'network' });
  }

  if (error instanceof Error) return new ApiError(error.message || GENERIC_MESSAGE, { kind: 'unknown' });
  return new ApiError(GENERIC_MESSAGE, { kind: 'unknown' });
}

/** Message safe to show to a user, for any thrown value. */
export function errorMessage(error: unknown): string {
  return toApiError(error).message;
}

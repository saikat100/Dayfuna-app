import { toApiError } from '../../api/errors';

export type AuthContext = 'login' | 'register' | 'forgot' | 'reset' | 'profile' | 'delete';

export interface AuthFailure {
  /** Message for the form-level alert (not tied to one field). */
  form?: string;
  /** Messages keyed by form field name. */
  fields: Record<string, string>;
}

export const RATE_LIMIT_MESSAGE = 'Too many attempts. Wait a few minutes, then try again.';

/**
 * Turns any thrown value from an auth call into field-level and form-level
 * messages: server validation errors land under their field, 409 on register
 * under the email, 429 gets a calm wait message, offline keeps its wording.
 */
export function mapAuthError(error: unknown, context: AuthContext, knownFields: readonly string[] = []): AuthFailure {
  const e = toApiError(error);
  const fields: Record<string, string> = {};

  if (e.isNetwork) return { form: e.message, fields };
  if (e.status === 429) return { form: RATE_LIMIT_MESSAGE, fields };

  if (e.fieldErrors.length > 0) {
    let unmatched: string | undefined;
    for (const fe of e.fieldErrors) {
      if (knownFields.includes(fe.field)) {
        if (!fields[fe.field]) fields[fe.field] = fe.message;
      } else if (!unmatched) {
        unmatched = fe.message;
      }
    }
    return { form: unmatched, fields };
  }

  if (context === 'register' && e.status === 409) {
    fields.email = 'An account with this email already exists. Try signing in instead.';
    return { fields };
  }
  if (context === 'login' && (e.status === 401 || e.status === 400)) {
    return { form: 'Incorrect email or password. Check them and try again.', fields };
  }
  if (context === 'delete' && e.status === 422 && /password/i.test(e.message)) {
    fields.password = e.message;
    return { fields };
  }
  if (context === 'delete' && e.status === 401) {
    fields.password = 'Password is incorrect';
    return { fields };
  }
  return { form: e.message, fields };
}

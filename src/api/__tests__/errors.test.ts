import { AxiosError, AxiosHeaders, type AxiosResponse } from 'axios';
import { ApiError, GENERIC_MESSAGE, NETWORK_MESSAGE, TIMEOUT_MESSAGE, errorMessage, toApiError } from '../errors';

function httpError(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() };
  const response = { status, data, statusText: '', headers: {}, config } as AxiosResponse;
  return new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, {}, response);
}

describe('toApiError', () => {
  it('maps a validation failure with field errors', () => {
    const e = toApiError(
      httpError(422, {
        success: false,
        message: 'Validation failed',
        errors: [
          { field: 'password', message: 'Password must contain at least one number' },
          { field: 'email', message: 'Enter a valid email address' },
        ],
      }),
    );
    expect(e).toBeInstanceOf(ApiError);
    expect(e.status).toBe(422);
    expect(e.isValidation).toBe(true);
    expect(e.message).toBe('Password must contain at least one number');
    expect(e.fieldMessage('email')).toBe('Enter a valid email address');
    expect(e.fieldMessage('name')).toBeUndefined();
  });

  it('keeps the backend message for client errors', () => {
    const e = toApiError(httpError(409, { success: false, message: 'These dates are no longer available' }));
    expect(e.status).toBe(409);
    expect(e.message).toBe('These dates are no longer available');
    expect(e.isNetwork).toBe(false);
  });

  it('hides server internals on 5xx', () => {
    const e = toApiError(httpError(500, { message: 'prisma exploded at line 4' }));
    expect(e.message).not.toMatch(/prisma/);
    expect(e.status).toBe(500);
  });

  it('flags auth failures and 404s', () => {
    expect(toApiError(httpError(401, { message: 'x' })).isUnauthorized).toBe(true);
    expect(toApiError(httpError(403, { message: 'x' })).isUnauthorized).toBe(true);
    expect(toApiError(httpError(404, { message: 'x' })).isNotFound).toBe(true);
  });

  it('explains rate limiting without a body message', () => {
    expect(toApiError(httpError(429, {})).message).toMatch(/Too many attempts/);
  });

  it('maps network failures and timeouts', () => {
    const net = toApiError(new AxiosError('Network Error', 'ERR_NETWORK'));
    expect(net.kind).toBe('network');
    expect(net.status).toBe(0);
    expect(net.message).toBe(NETWORK_MESSAGE);
    expect(net.isNetwork).toBe(true);
    const slow = toApiError(new AxiosError('timeout of 20000ms exceeded', 'ECONNABORTED'));
    expect(slow.kind).toBe('timeout');
    expect(slow.message).toBe(TIMEOUT_MESSAGE);
    expect(slow.isNetwork).toBe(true);
  });

  it('wraps unknown values and is idempotent', () => {
    expect(toApiError('boom').message).toBe(GENERIC_MESSAGE);
    expect(toApiError(new Error('bad thing')).message).toBe('bad thing');
    const e = new ApiError('x', { status: 418 });
    expect(toApiError(e)).toBe(e);
    expect(errorMessage(e)).toBe('x');
  });
});

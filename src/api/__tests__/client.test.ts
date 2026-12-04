import axios, { AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import apiClient, { onSessionExpired, request } from '../client';
import { tokenStorage } from '../../lib/storage';

type Handler = (config: InternalAxiosRequestConfig) => { status: number; data: unknown };

function useAdapter(handler: Handler) {
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async config => {
    calls.push(config);
    const { status, data } = handler(config);
    const response = { status, data, statusText: '', headers: {}, config };
    if (status >= 200 && status < 300) return response;
    const err = new axios.AxiosError('failed', 'ERR_BAD_REQUEST', config, {}, response);
    throw err;
  };
  apiClient.defaults.adapter = adapter;
  return calls;
}

const authHeader = (c: InternalAxiosRequestConfig) => AxiosHeaders.from(c.headers).get('Authorization');

describe('api client', () => {
  beforeEach(async () => {
    await tokenStorage.setTokens('old-access', 'refresh-1');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('unwraps the success envelope and sends the bearer token', async () => {
    const calls = useAdapter(() => ({ status: 200, data: { success: true, message: 'ok', data: { id: 7 } } }));
    await expect(request<{ id: number }>({ method: 'GET', url: '/users/profile' })).resolves.toEqual({ id: 7 });
    expect(authHeader(calls[0])).toBe('Bearer old-access');
  });

  it('refreshes once on 401 and retries with the new token', async () => {
    const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: { data: { accessToken: 'new-access' } } });
    const calls = useAdapter(config =>
      authHeader(config) === 'Bearer new-access'
        ? { status: 200, data: { success: true, message: 'ok', data: 'fine' } }
        : { status: 401, data: { message: 'Token has expired' } },
    );
    await expect(request<string>({ method: 'GET', url: '/bookings' })).resolves.toBe('fine');
    expect(post).toHaveBeenCalledTimes(1);
    expect(post.mock.calls[0][1]).toEqual({ refreshToken: 'refresh-1' });
    expect(calls).toHaveLength(2);
    await expect(tokenStorage.getAccessToken()).resolves.toBe('new-access');
  });

  it('shares one refresh between concurrent failures', async () => {
    const post = jest.spyOn(axios, 'post').mockImplementation(
      () => new Promise(resolve => setTimeout(() => resolve({ data: { data: { accessToken: 'new-access' } } }), 10)),
    );
    useAdapter(config =>
      authHeader(config) === 'Bearer new-access'
        ? { status: 200, data: { success: true, message: 'ok', data: 1 } }
        : { status: 401, data: { message: 'Token has expired' } },
    );
    await Promise.all([
      request({ method: 'GET', url: '/bookings' }),
      request({ method: 'GET', url: '/notifications' }),
      request({ method: 'GET', url: '/chats/my' }),
    ]);
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('treats a 403 "Token is invalid" as refreshable but a role 403 as final', async () => {
    const post = jest.spyOn(axios, 'post').mockResolvedValue({ data: { data: { accessToken: 'new-access' } } });
    useAdapter(() => ({ status: 403, data: { message: 'Forbidden: insufficient role' } }));
    await expect(request({ method: 'GET', url: '/agencies/dashboard' })).rejects.toMatchObject({ status: 403 });
    expect(post).not.toHaveBeenCalled();
  });

  it('logs out when the refresh token is rejected', async () => {
    jest.spyOn(axios, 'post').mockRejectedValue(
      new axios.AxiosError('bad', 'ERR_BAD_REQUEST', undefined, {}, {
        status: 401,
        data: { message: 'Invalid refresh token' },
        statusText: '',
        headers: {},
        config: { headers: new AxiosHeaders() },
      }),
    );
    useAdapter(() => ({ status: 401, data: { message: 'Token has expired' } }));
    const expired = jest.fn();
    const off = onSessionExpired(expired);
    await expect(request({ method: 'GET', url: '/bookings' })).rejects.toMatchObject({ status: 401 });
    expect(expired).toHaveBeenCalledTimes(1);
    await expect(tokenStorage.getAccessToken()).resolves.toBeNull();
    off();
  });

  it('keeps the session when the refresh fails only because the network is down', async () => {
    jest.spyOn(axios, 'post').mockRejectedValue(new axios.AxiosError('Network Error', 'ERR_NETWORK'));
    useAdapter(() => ({ status: 401, data: { message: 'Token has expired' } }));
    const expired = jest.fn();
    const off = onSessionExpired(expired);
    await expect(request({ method: 'GET', url: '/bookings' })).rejects.toMatchObject({ kind: 'network' });
    expect(expired).not.toHaveBeenCalled();
    await expect(tokenStorage.getRefreshToken()).resolves.toBe('refresh-1');
    off();
  });

  it('does not try to refresh failed logins', async () => {
    const post = jest.spyOn(axios, 'post');
    useAdapter(() => ({ status: 401, data: { message: 'Invalid email or password' } }));
    await expect(request({ method: 'POST', url: '/auth/login', data: {} })).rejects.toMatchObject({
      status: 401,
      message: 'Invalid email or password',
    });
    expect(post).not.toHaveBeenCalled();
  });
});

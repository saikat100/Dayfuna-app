import axios, { type AxiosRequestConfig, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../config/env';
import { tokenStorage } from '../lib/storage';
import { ApiError, toApiError } from './errors';
import type { ApiResponse, Paginated } from '../types';

export { ApiError, toApiError, errorMessage } from './errors';

// ─── Session-expired event ────────────────────────────────────────────────────
// RN has no router to redirect from here. AuthContext subscribes and resets.

type Listener = () => void;
let sessionExpiredListeners: Listener[] = [];

export function onSessionExpired(listener: Listener): () => void {
  sessionExpiredListeners.push(listener);
  return () => {
    sessionExpiredListeners = sessionExpiredListeners.filter(l => l !== listener);
  };
}

function emitSessionExpired() {
  sessionExpiredListeners.forEach(l => l());
}

// ─── Axios instance ───────────────────────────────────────────────────────────

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Refresh once, queue concurrent requests ─────────────────────────────────

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

let refreshPromise: Promise<string> | null = null;

const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/forgot-password', '/auth/reset-password'];

/**
 * The backend answers 401 for a missing/expired token and 403 for an invalid
 * one ("Token is invalid or has expired", "This account is no longer
 * available"). Other 403s are role checks and must not trigger a refresh.
 */
function isAuthFailure(status: number | undefined, message: string): boolean {
  if (status === 401) return true;
  return status === 403 && /token|no longer available/i.test(message);
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = await tokenStorage.getRefreshToken();
  if (!refreshToken) throw new ApiError('Session expired', { status: 401 });
  try {
    // Plain axios (not apiClient) so this call can never recurse into the interceptor.
    const res = await axios.post<ApiResponse<{ accessToken: string; refreshToken?: string }>>(
      `${API_BASE_URL}/auth/refresh`,
      { refreshToken },
      { timeout: REQUEST_TIMEOUT_MS, headers: { 'Content-Type': 'application/json' } },
    );
    const accessToken = res.data.data?.accessToken;
    if (!accessToken) throw new ApiError('Session expired', { status: 401 });
    const rotated = res.data.data.refreshToken;
    if (rotated) await tokenStorage.setTokens(accessToken, rotated);
    else await tokenStorage.setAccessToken(accessToken);
    return accessToken;
  } catch (e) {
    throw toApiError(e);
  }
}

apiClient.interceptors.response.use(
  response => response,
  async error => {
    const apiError = toApiError(error);
    const original = error?.config as RetriableConfig | undefined;
    const url = original?.url ?? '';
    const isPublic = PUBLIC_AUTH_PATHS.some(p => url.includes(p));

    if (!original || original._retry || isPublic || !isAuthFailure(apiError.status, apiError.message)) {
      return Promise.reject(apiError);
    }
    // Requests sent without a token (guest browsing) have nothing to refresh.
    if (!original.headers?.Authorization) return Promise.reject(apiError);

    original._retry = true;
    // One shared refresh: concurrent 401s await the same promise, then retry.
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }

    try {
      const token = await refreshPromise;
      original.headers.Authorization = `Bearer ${token}`;
      return await apiClient(original);
    } catch (refreshOrRetryError) {
      const e = toApiError(refreshOrRetryError);
      // Log out only when the server rejected the refresh token. A network
      // failure keeps the session so the user can retry when back online.
      if (e.isUnauthorized || e.status === 400) {
        await tokenStorage.clearTokens();
        emitSessionExpired();
      }
      return Promise.reject(e);
    }
  },
);

// ─── Typed helpers ────────────────────────────────────────────────────────────

/** GET/POST/... returning only `data` from the `{ success, message, data }` envelope. */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const res: AxiosResponse<ApiResponse<T>> = await apiClient.request(config);
  return res.data.data;
}

/** Same, but for list endpoints that return `{ data: T[], meta }`. */
export async function requestPage<T>(config: AxiosRequestConfig): Promise<Paginated<T>> {
  const res: AxiosResponse<Partial<Paginated<T>>> = await apiClient.request(config);
  return {
    data: res.data?.data ?? [],
    meta: res.data?.meta ?? { total: 0, page: 1, limit: 10, totalPages: 0 },
  };
}

export default apiClient;

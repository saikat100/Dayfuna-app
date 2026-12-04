import { request } from './client';
import type { User, UserRole } from '../types';

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  /** `USER` (guest) or `AGENCY` (host). ADMIN cannot register. */
  role?: Exclude<UserRole, 'ADMIN'>;
  phone?: string;
  /** Host or business name when `role` is AGENCY (defaults to `name` on the server). */
  agencyName?: string;
}

export const login = (body: { email: string; password: string }) =>
  request<AuthResponse>({ method: 'POST', url: '/auth/login', data: body });

export const register = (body: RegisterInput) =>
  request<AuthResponse>({ method: 'POST', url: '/auth/register', data: body });

/** Best effort: never throws, the local session is cleared regardless. */
export const logout = async (): Promise<void> => {
  try {
    await request<unknown>({ method: 'POST', url: '/auth/logout' });
  } catch {
    // ignore
  }
};

export const getMe = async (): Promise<User> => {
  const data = await request<{ user: User } | User>({ method: 'GET', url: '/auth/me' });
  return 'user' in data ? data.user : data;
};

export const forgotPassword = (email: string) =>
  request<unknown>({ method: 'POST', url: '/auth/forgot-password', data: { email } });

export const resetPassword = (token: string, password: string) =>
  request<unknown>({ method: 'POST', url: '/auth/reset-password', data: { token, password } });

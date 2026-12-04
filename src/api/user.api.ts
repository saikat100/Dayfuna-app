import { request } from './client';
import type { User, UserDashboard } from '../types';

export const getProfile = () => request<User>({ method: 'GET', url: '/users/profile' });

export const updateProfile = (body: { name?: string; phone?: string }) =>
  request<User>({ method: 'PUT', url: '/users/profile', data: body });

/** Guest booking statistics. */
export const getUserDashboard = () => request<UserDashboard>({ method: 'GET', url: '/users/dashboard' });

/**
 * Permanently deletes (soft delete + anonymise) the signed-in account.
 * Contract: `DELETE /users/me` with body `{ password }`, success envelope.
 * Required by App Store guideline 5.1.1(v).
 */
export const deleteAccount = (password: string) =>
  request<unknown>({ method: 'DELETE', url: '/users/me', data: { password } });

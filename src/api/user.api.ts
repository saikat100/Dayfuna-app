import { request } from './client';
import type { BlockedUser, User, UserDashboard } from '../types';

export const getProfile = () => request<User>({ method: 'GET', url: '/users/profile' });

/** `avatar` must be an https URL (upload with `uploadImage` first). */
export const updateProfile = (body: { name?: string; phone?: string; avatar?: string }) =>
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

// ─── Blocking (App Store guideline 1.2) ──────────────────────────────────────

/** Idempotent. 422 when blocking yourself or an admin. */
export const blockUser = (id: number) =>
  request<{ blocked: true; user: Pick<User, 'id' | 'name' | 'avatar'> }>({ method: 'POST', url: `/users/${id}/block` });

/** Idempotent. */
export const unblockUser = (id: number) => request<{ blocked: false }>({ method: 'DELETE', url: `/users/${id}/block` });

export const getBlockedUsers = async (): Promise<BlockedUser[]> =>
  (await request<BlockedUser[]>({ method: 'GET', url: '/users/blocked' })) ?? [];

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/auth.api';
import { onSessionExpired } from '../api/client';
import { tokenStorage } from '../lib/storage';
import type { User, UserRole } from '../types';

export interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isHost: boolean;
  isAdmin: boolean;
  /** True only while the stored session is being checked at launch. */
  isLoading: boolean;
  /** Resolves with the signed-in user; rejects with ApiError (use `errorMessage`). */
  login: (email: string, password: string) => Promise<User>;
  register: (input: authApi.RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  /** Re-fetch `/auth/me` (after profile edits or role changes). */
  refreshUser: () => Promise<User | null>;
  /** Patch the cached user without a request. */
  updateUser: (patch: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await tokenStorage.getAccessToken();
        if (!token) return;
        const me = await authApi.getMe();
        if (active) setUser(me);
      } catch (e) {
        // An offline launch keeps the tokens; the first request will retry.
        const status = (e as { status?: number })?.status ?? 0;
        if (status === 401 || status === 403) await tokenStorage.clearTokens();
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // The API client clears tokens and emits this when a refresh is rejected.
  useEffect(() => onSessionExpired(() => setUser(null)), []);

  const login = useCallback(async (email: string, password: string) => {
    const { accessToken, refreshToken, user: me } = await authApi.login({ email, password });
    await tokenStorage.setTokens(accessToken, refreshToken);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (input: authApi.RegisterInput) => {
    const { accessToken, refreshToken, user: me } = await authApi.register(input);
    await tokenStorage.setTokens(accessToken, refreshToken);
    setUser(me);
    return me;
  }, []);

  const logout = useCallback(async () => {
    await authApi.logout();
    await tokenStorage.clearTokens();
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const me = await authApi.getMe();
      setUser(me);
      return me;
    } catch {
      return null;
    }
  }, []);

  const updateUser = useCallback((patch: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      role: user?.role ?? null,
      isAuthenticated: !!user,
      isHost: user?.role === 'AGENCY',
      isAdmin: user?.role === 'ADMIN',
      isLoading,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    }),
    [user, isLoading, login, register, logout, refreshUser, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

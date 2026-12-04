import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { prefs } from '../lib/storage';
import { useAuth } from './AuthContext';

export type AppMode = 'guest' | 'host';

interface AppModeContextType {
  /** Which tab set is showing. Only AGENCY users can be in `host`. */
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  toggleMode: () => void;
  /** True when the signed-in user can switch (AGENCY). */
  canSwitch: boolean;
}

const AppModeContext = createContext<AppModeContextType | null>(null);

const KEY = 'appMode';

export function AppModeProvider({ children }: { children: React.ReactNode }) {
  const { isHost } = useAuth();
  const [stored, setStored] = useState<AppMode>('host');

  useEffect(() => {
    prefs.getJSON<AppMode>(KEY, 'host').then(setStored);
  }, []);

  const setMode = useCallback((next: AppMode) => {
    setStored(next);
    prefs.setJSON(KEY, next);
  }, []);

  const mode: AppMode = isHost ? stored : 'guest';

  const value = useMemo<AppModeContextType>(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode(mode === 'host' ? 'guest' : 'host'),
      canSwitch: isHost,
    }),
    [mode, setMode, isHost],
  );

  return <AppModeContext.Provider value={value}>{children}</AppModeContext.Provider>;
}

export function useAppMode(): AppModeContextType {
  const ctx = useContext(AppModeContext);
  if (!ctx) throw new Error('useAppMode must be used within AppModeProvider');
  return ctx;
}

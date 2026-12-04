import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';
import { prefs } from './storage';

export type AppearancePref = 'system' | 'light' | 'dark';

const KEY = 'appearance';
let current: AppearancePref = 'system';
const listeners = new Set<() => void>();

function isPref(v: unknown): v is AppearancePref {
  return v === 'system' || v === 'light' || v === 'dark';
}

/** `system` hands control back to the OS; light/dark force the whole app, native controls included. */
export function applyAppearance(pref: AppearancePref): void {
  Appearance.setColorScheme(pref === 'system' ? 'auto' : pref);
}

/** Call once at launch: restores the saved choice. */
export async function initAppearance(): Promise<void> {
  const saved = await prefs.getJSON<unknown>(KEY, 'system');
  current = isPref(saved) ? saved : 'system';
  applyAppearance(current);
  listeners.forEach(l => l());
}

export function setAppearance(pref: AppearancePref): void {
  current = pref;
  applyAppearance(pref);
  prefs.setJSON(KEY, pref);
  listeners.forEach(l => l());
}

export function useAppearancePref(): AppearancePref {
  return useSyncExternalStore(
    l => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => current,
    () => current,
  );
}

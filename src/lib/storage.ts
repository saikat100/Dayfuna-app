import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

// ─── Tokens (Keychain on iOS, Keystore-backed encrypted storage on Android) ──

const KEYCHAIN_SERVICE = 'com.dayfuna.app.auth';
const FIRST_RUN_KEY = 'dayfuna.installed';

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

// In-memory copy so the request interceptor never waits on the Keychain.
let cache: Tokens | null = null;
let loaded: Promise<void> | null = null;

async function load(): Promise<void> {
  try {
    // iOS keeps Keychain items across uninstall/reinstall. A fresh install must
    // not inherit a previous install's session.
    const seen = await AsyncStorage.getItem(FIRST_RUN_KEY);
    if (!seen) {
      await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
      await AsyncStorage.setItem(FIRST_RUN_KEY, '1');
      cache = null;
      return;
    }
    const creds = await Keychain.getGenericPassword({ service: KEYCHAIN_SERVICE });
    if (creds) {
      const parsed = JSON.parse(creds.password) as Partial<Tokens>;
      if (parsed.accessToken && parsed.refreshToken) {
        cache = { accessToken: parsed.accessToken, refreshToken: parsed.refreshToken };
      }
    }
  } catch {
    cache = null;
  }
}

function ready(): Promise<void> {
  if (!loaded) loaded = load();
  return loaded;
}

async function persist(tokens: Tokens): Promise<void> {
  cache = tokens;
  await Keychain.setGenericPassword('dayfuna', JSON.stringify(tokens), {
    service: KEYCHAIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  });
}

export const tokenStorage = {
  async getAccessToken(): Promise<string | null> {
    await ready();
    return cache?.accessToken ?? null;
  },
  async getRefreshToken(): Promise<string | null> {
    await ready();
    return cache?.refreshToken ?? null;
  },
  async setTokens(accessToken: string, refreshToken: string): Promise<void> {
    await ready();
    await persist({ accessToken, refreshToken });
  },
  async setAccessToken(accessToken: string): Promise<void> {
    await ready();
    if (!cache) return;
    await persist({ ...cache, accessToken });
  },
  async clearTokens(): Promise<void> {
    await ready();
    cache = null;
    await Keychain.resetGenericPassword({ service: KEYCHAIN_SERVICE });
  },
};

// ─── Plain preferences (non-sensitive: favourites, onboarding flags) ─────────

export const prefs = {
  async getJSON<T>(key: string, fallback: T): Promise<T> {
    try {
      const raw = await AsyncStorage.getItem(`dayfuna.${key}`);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  async setJSON(key: string, value: unknown): Promise<void> {
    try {
      await AsyncStorage.setItem(`dayfuna.${key}`, JSON.stringify(value));
    } catch {
      // Preferences are best-effort.
    }
  },
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`dayfuna.${key}`);
    } catch {
      // ignore
    }
  },
};

import { Platform } from 'react-native';

/**
 * Dev builds talk to a local DayfunaBackend (`npm run dev`, port 8000):
 *   iOS simulator    -> localhost
 *   Android emulator -> 10.0.2.2 (the host machine)
 * On a physical device in dev, set DEV_API_HOST to the machine's LAN IP.
 * Release builds always use production over HTTPS.
 *
 * Set USE_LIVE_API to true to point a dev build (simulator/emulator/device)
 * at the live API too. Be careful: it reads and writes real production data.
 */
const USE_LIVE_API = false;
const DEV_API_HOST: string | null = null;

const DEV_HOST = DEV_API_HOST ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');

export const API_BASE_URL: string = __DEV__ && !USE_LIVE_API
  ? `http://${DEV_HOST}:8000/api/v1`
  : 'https://dayfuna.com/api/v1';

/** Public website. Legal pages and support live here. */
export const WEB_BASE_URL = 'https://dayfuna.com';

export const LEGAL_URLS = {
  privacy: `${WEB_BASE_URL}/privacy`,
  terms: `${WEB_BASE_URL}/terms`,
  support: `${WEB_BASE_URL}/contact`,
} as const;

export const SUPPORT_EMAIL = 'support@dayfuna.com';

/** Deep link scheme registered in Info.plist / AndroidManifest. */
export const APP_SCHEME = 'dayfuna';

/** Hosts for universal / app links (Associated Domains and Android App Links). */
export const UNIVERSAL_LINK_HOSTS = ['dayfuna.com', 'www.dayfuna.com'] as const;

export const REQUEST_TIMEOUT_MS = 20000;
export const UPLOAD_TIMEOUT_MS = 60000;

/** Shown in Settings and About. Keep in step with the native version (Info.plist CFBundleShortVersionString / build.gradle versionName). */
export const APP_VERSION = '2.0.0';
export const APP_BUILD = '101';

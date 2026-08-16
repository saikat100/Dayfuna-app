import { Platform } from 'react-native';

// Android emulator can't reach the host machine via `localhost` — it maps
// `10.0.2.2` to the host loopback instead. iOS simulator shares the host
// network directly, so `localhost` works there.
const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL = __DEV__
  ? `http://${DEV_HOST}:8000/api/v1`
  : 'https://dayfuna.com/api/v1';

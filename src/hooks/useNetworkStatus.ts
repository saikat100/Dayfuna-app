import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

/**
 * True unless the device is known to be offline. `null` reachability counts as
 * online so a slow probe never shows a false offline banner.
 */
export function useIsOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setOnline(state.isConnected !== false && state.isInternetReachable !== false);
    });
    return unsubscribe;
  }, []);
  return online;
}

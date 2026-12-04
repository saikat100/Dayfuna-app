import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import type { RootStackParamList } from './types';

/**
 * Gate an action behind sign-in. Signed-in: runs `action`. Signed-out: opens
 * the Login modal (with an optional reason line such as "Sign in to request
 * this stay"); once login succeeds the modal group unmounts and the user lands
 * back on the screen they came from, where they can repeat the action.
 *
 * ```ts
 * const requireAuth = useRequireAuth();
 * <Button title="Request to book" onPress={() => requireAuth(() => goToReview(), 'Sign in to request this stay')} />
 * ```
 */
export function useRequireAuth() {
  const { isAuthenticated } = useAuth();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  return useCallback(
    (action: () => void, reason?: string) => {
      if (isAuthenticated) action();
      else navigation.navigate('Login', { reason });
    },
    [isAuthenticated, navigation],
  );
}

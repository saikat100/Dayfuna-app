import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';

/**
 * The signed-in host's agency id. `/auth/login` returns the user without the
 * agency, so it is fetched once via `/auth/me` when missing.
 * `settled` is true once we know (found, or the lookup finished without one).
 */
export function useHostAgency(): { agencyId: number | undefined; settled: boolean } {
  const { user, refreshUser } = useAuth();
  const asked = useRef(false);
  const agencyId = user?.agency?.id;
  useEffect(() => {
    if (user && !agencyId && !asked.current) {
      asked.current = true;
      refreshUser();
    }
  }, [user, agencyId, refreshUser]);
  return { agencyId, settled: !!agencyId || asked.current };
}

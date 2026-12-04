import { useCallback, useEffect, useRef, useState } from 'react';
import { toApiError, type ApiError } from '../api/errors';

export interface UseApiOptions<T> {
  /** Set false to hold the request (for example until a slug is known). Default true. */
  enabled?: boolean;
  /** Seed value shown before the first response. */
  initialData?: T | null;
}

export interface UseApiResult<T> {
  data: T | null;
  error: ApiError | null;
  /** True during the first load and after `deps` change (no data yet). */
  loading: boolean;
  /** True during pull-to-refresh; data stays on screen. */
  refreshing: boolean;
  /** Reload with the spinner state (retry button). */
  refetch: () => Promise<void>;
  /** Reload silently behind existing data (RefreshControl). */
  refresh: () => Promise<void>;
  setData: (next: T | null | ((prev: T | null) => T | null)) => void;
}

/**
 * Query-like fetch hook. Reloads when `deps` change, ignores stale responses,
 * never sets state after unmount, and exposes `refetch` / `refresh`.
 *
 * ```ts
 * const { data, loading, error, refetch } = useApi(() => serviceApi.getServiceBySlug(slug), [slug]);
 * if (loading) return <Skeleton />;
 * if (error) return <ErrorState error={error} onRetry={refetch} />;
 * ```
 */
export function useApi<T>(
  fetcher: () => Promise<T>,
  deps: ReadonlyArray<unknown> = [],
  options: UseApiOptions<T> = {},
): UseApiResult<T> {
  const { enabled = true, initialData = null } = options;
  const [data, setData] = useState<T | null>(initialData);
  const [error, setError] = useState<ApiError | null>(null);
  const [loading, setLoading] = useState<boolean>(enabled && initialData == null);
  const [refreshing, setRefreshing] = useState(false);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const requestId = useRef(0);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const run = useCallback(async (mode: 'load' | 'refresh') => {
    const id = ++requestId.current;
    if (mode === 'load') setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const result = await fetcherRef.current();
      if (mounted.current && id === requestId.current) setData(result);
    } catch (e) {
      if (mounted.current && id === requestId.current) setError(toApiError(e));
    } finally {
      if (mounted.current && id === requestId.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    run('load');
    // `deps` is the caller's dependency list by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, run, ...deps]);

  const refetch = useCallback(() => run('load'), [run]);
  const refresh = useCallback(() => run('refresh'), [run]);

  return { data, error, loading, refreshing, refetch, refresh, setData };
}

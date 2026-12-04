import { useCallback, useEffect, useRef, useState } from 'react';
import { toApiError, type ApiError } from '../api/errors';
import type { Paginated } from '../types';

export interface UsePaginatedListOptions {
  enabled?: boolean;
}

export interface UsePaginatedListResult<T> {
  items: T[];
  /** First page loading (show skeletons). */
  loading: boolean;
  /** Next page loading (show a footer spinner). */
  loadingMore: boolean;
  /** Pull-to-refresh in progress. */
  refreshing: boolean;
  error: ApiError | null;
  hasMore: boolean;
  total: number;
  /** Pull-to-refresh: reload page 1 behind the current items. */
  refresh: () => Promise<void>;
  /** Reload page 1 with the loading state (retry button). */
  reload: () => Promise<void>;
  /** FlatList `onEndReached`. Safe to call repeatedly. */
  loadMore: () => void;
  setItems: (next: T[] | ((prev: T[]) => T[])) => void;
}

/**
 * Drives an infinite-scroll FlatList on top of any `{ data, meta }` endpoint.
 * Resets to page 1 whenever `deps` change; stale responses are discarded.
 *
 * ```ts
 * const list = usePaginatedList(p => bookingApi.getBookings({ page: p, limit: 10, status }), [status]);
 * <FlatList data={list.items} onEndReached={list.loadMore} refreshing={list.refreshing} onRefresh={list.refresh} />
 * ```
 */
export function usePaginatedList<T>(
  fetcher: (page: number) => Promise<Paginated<T>>,
  deps: ReadonlyArray<unknown> = [],
  options: UsePaginatedListOptions = {},
): UsePaginatedListResult<T> {
  const { enabled = true } = options;
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(enabled);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const requestId = useRef(0);
  const mounted = useRef(true);
  const busy = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const load = useCallback(async (target: number, mode: 'initial' | 'refresh' | 'more') => {
    const id = ++requestId.current;
    busy.current = true;
    if (mode === 'initial') setLoading(true);
    if (mode === 'refresh') setRefreshing(true);
    if (mode === 'more') setLoadingMore(true);
    setError(null);
    try {
      const res = await fetcherRef.current(target);
      if (!mounted.current || id !== requestId.current) return;
      setItems(prev => (mode === 'more' ? [...prev, ...res.data] : res.data));
      setPage(res.meta.page || target);
      setTotalPages(res.meta.totalPages || 1);
      setTotal(res.meta.total ?? res.data.length);
    } catch (e) {
      if (mounted.current && id === requestId.current) setError(toApiError(e));
    } finally {
      if (mounted.current && id === requestId.current) {
        busy.current = false;
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setItems([]);
    setPage(0);
    load(1, 'initial');
    // `deps` is the caller's dependency list by design.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, load, ...deps]);

  const refresh = useCallback(() => load(1, 'refresh'), [load]);
  const reload = useCallback(() => load(1, 'initial'), [load]);

  const hasMore = page > 0 && page < totalPages;
  const loadMore = useCallback(() => {
    if (!busy.current && hasMore && !error) load(page + 1, 'more');
  }, [load, hasMore, page, error]);

  return { items, loading, loadingMore, refreshing, error, hasMore, total, refresh, reload, loadMore, setItems };
}

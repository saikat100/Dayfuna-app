import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { ApiError } from '../../api/errors';
import type { Paginated } from '../../types';
import { useApi, type UseApiResult } from '../useApi';
import { useDebounce } from '../useDebounce';
import { usePaginatedList, type UsePaginatedListResult } from '../usePaginatedList';

// Minimal renderHook: react-test-renderer only.
function renderHook<T, P>(hook: (props: P) => T, initialProps: P) {
  const result = { current: undefined as unknown as T };
  function Harness({ props }: { props: P }) {
    result.current = hook(props);
    return null;
  }
  let renderer!: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    renderer = ReactTestRenderer.create(<Harness props={initialProps} />);
  });
  return {
    result,
    rerender: (props: P) =>
      act(() => {
        renderer.update(<Harness props={props} />);
      }),
    unmount: () => act(() => renderer.unmount()),
  };
}

const flush = () => act(async () => {});

describe('useApi', () => {
  it('loads data, then reloads when deps change and ignores stale responses', async () => {
    const resolvers: Record<string, (v: string) => void> = {};
    const fetcher = (id: string) => () => new Promise<string>(resolve => (resolvers[id] = resolve));
    const { result, rerender } = renderHook<UseApiResult<string>, string>(id => useApi(fetcher(id), [id]), 'a');
    expect(result.current.loading).toBe(true);
    rerender('b');
    await act(async () => {
      resolvers.b('B');
    });
    await act(async () => {
      resolvers.a('A'); // stale
    });
    expect(result.current.data).toBe('B');
    expect(result.current.loading).toBe(false);
  });

  it('exposes a typed ApiError and can refetch', async () => {
    let fail = true;
    const { result } = renderHook(() => useApi(async () => {
      if (fail) throw new ApiError('Nope', { status: 500 });
      return 'ok';
    }), undefined);
    await flush();
    const r1: UseApiResult<string> = result.current;
    expect(r1.error).toBeInstanceOf(ApiError);
    expect(r1.error?.message).toBe('Nope');
    fail = false;
    await act(async () => {
      await result.current.refetch();
    });
    expect(result.current.data).toBe('ok');
    expect(result.current.error).toBeNull();
  });

  it('does not fetch while disabled', async () => {
    const fetcher = jest.fn(async () => 1);
    const { result } = renderHook(() => useApi(fetcher, [], { enabled: false }), undefined);
    await flush();
    expect(fetcher).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });
});

describe('usePaginatedList', () => {
  const page = (n: number, totalPages = 3): Paginated<number> => ({
    data: [n * 10 + 1, n * 10 + 2],
    meta: { total: 6, page: n, limit: 2, totalPages },
  });

  it('accumulates pages, stops at the end and refreshes to page 1', async () => {
    const fetcher = jest.fn(async (p: number) => page(p));
    const { result } = renderHook(() => usePaginatedList(fetcher), undefined);
    await flush();
    const first: UsePaginatedListResult<number> = result.current;
    expect(first.items).toEqual([11, 12]);
    expect(first.hasMore).toBe(true);

    await act(async () => result.current.loadMore());
    await act(async () => result.current.loadMore());
    expect(result.current.items).toEqual([11, 12, 21, 22, 31, 32]);
    expect(result.current.hasMore).toBe(false);

    await act(async () => result.current.loadMore());
    expect(fetcher).toHaveBeenCalledTimes(3);

    await act(async () => {
      await result.current.refresh();
    });
    expect(result.current.items).toEqual([11, 12]);
  });

  it('resets when deps change and surfaces errors', async () => {
    const fetcher = jest.fn(async (p: number) => {
      if (p === 2) throw new ApiError('Offline', { kind: 'network' });
      return page(p);
    });
    const { result, rerender } = renderHook<UsePaginatedListResult<number>, string>(q => usePaginatedList(fetcher, [q]), 'x');
    await flush();
    await act(async () => result.current.loadMore());
    expect(result.current.error?.isNetwork).toBe(true);
    expect(result.current.items).toEqual([11, 12]);
    rerender('y');
    await flush();
    expect(result.current.error).toBeNull();
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});

describe('useDebounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('only emits the last value after the delay', () => {
    const { result, rerender } = renderHook<string, string>(v => useDebounce(v, 300), 'a');
    rerender('ab');
    rerender('abc');
    expect(result.current).toBe('a');
    act(() => {
      jest.advanceTimersByTime(299);
    });
    expect(result.current).toBe('a');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('abc');
  });
});

import { useEffect } from 'react';
import { getServiceAvailability, getServiceBySlug } from '../api/service.api';
import { availabilityHorizon, normalizeRanges } from '../lib/explore';
import { todayISO } from '../lib/dates';
import type { Service, UnavailableRange } from '../types';
import { useApi } from './useApi';

const cache = new Map<string, Service>();

/** Remember a listing the user has already seen, so the next booking step opens instantly. */
export function rememberService(service: Service) {
  cache.set(service.slug, service);
}

/**
 * Listing by slug. Steps of the booking flow reuse the copy the detail screen
 * already loaded (shown at once) and revalidate behind it.
 */
export function useService(slug: string) {
  const cached = cache.get(slug) ?? null;
  const api = useApi(() => getServiceBySlug(slug), [slug], { initialData: cached });
  useEffect(() => {
    if (api.data) cache.set(api.data.slug, api.data);
  }, [api.data]);
  return api;
}

export interface AvailabilityInfo {
  unavailable: UnavailableRange[];
  minNights: number;
  maxNights: number | null;
}

/** Taken nights for the next 12 months. Falls back to "all free" if the request fails (the server still enforces). */
export function useAvailability(serviceId: number | undefined, enabled = true) {
  const api = useApi(
    async () => {
      const from = todayISO();
      const a = await getServiceAvailability(serviceId as number, from, availabilityHorizon(from));
      return { unavailable: normalizeRanges(a.unavailable), minNights: a.minNights, maxNights: a.maxNights } as AvailabilityInfo;
    },
    [serviceId],
    { enabled: enabled && !!serviceId },
  );
  return api;
}

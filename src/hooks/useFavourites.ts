import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { prefs } from '../lib/storage';
import type { Service } from '../types';

/** The slice of a listing we keep on the device so Favourites can render offline-first. */
export type ServiceSummary = Pick<
  Service,
  | 'id'
  | 'slug'
  | 'title'
  | 'thumbnail'
  | 'price'
  | 'priceType'
  | 'currency'
  | 'rating'
  | 'totalReviews'
  | 'city'
  | 'area'
  | 'propertyType'
  | 'maxGuests'
  | 'bedrooms'
>;

const KEY = 'favourites.v1';

let items: ServiceSummary[] = [];
let hydrated = false;
let hydrating: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach(l => l());
}

export function toSummary(s: ServiceSummary | Service): ServiceSummary {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    thumbnail: s.thumbnail ?? null,
    price: s.price,
    priceType: s.priceType,
    currency: s.currency,
    rating: s.rating,
    totalReviews: s.totalReviews,
    city: s.city ?? null,
    area: s.area ?? null,
    propertyType: s.propertyType ?? null,
    maxGuests: s.maxGuests ?? null,
    bedrooms: s.bedrooms ?? null,
  };
}

function hydrate(): Promise<void> {
  if (!hydrating) {
    hydrating = prefs.getJSON<ServiceSummary[]>(KEY, []).then(stored => {
      // Anything toggled before storage answered wins over the stored copy.
      const known = new Set(items.map(i => i.id));
      items = [...items, ...(Array.isArray(stored) ? stored.filter(s => s && !known.has(s.id)) : [])];
      hydrated = true;
      emit();
    });
  }
  return hydrating;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!hydrated) hydrate();
  return () => {
    listeners.delete(listener);
  };
}

const getSnapshot = () => items;

/** Toggle without a hook (used by tests and non-React callers). */
export function toggleFavourite(service: ServiceSummary | Service): boolean {
  const exists = items.some(i => i.id === service.id);
  items = exists ? items.filter(i => i.id !== service.id) : [toSummary(service), ...items];
  emit();
  prefs.setJSON(KEY, items);
  return !exists;
}

/** Test helper: forget in-memory state. */
export function resetFavouritesForTests() {
  items = [];
  hydrated = false;
  hydrating = null;
  listeners.clear();
}

/**
 * On-device favourites (no account needed), persisted and shared across screens.
 * `items` is newest-first.
 */
export function useFavourites() {
  const current = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const ids = useMemo(() => current.map(i => i.id), [current]);
  const isFavourite = useCallback((id: number) => current.some(i => i.id === id), [current]);
  const toggle = useCallback((service: ServiceSummary | Service) => toggleFavourite(service), []);
  return { ids, isFavourite, toggle, items: current };
}

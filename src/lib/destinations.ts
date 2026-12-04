import type { CitySummary } from '../types';

/**
 * Offline fallback only. Destinations and city filters come from
 * `GET /services/cities`; this list is used when that request fails so the
 * city chips and tiles still have names (without counts or photos).
 */
export const DESTINATION_CITIES = ["Cox's Bazar", 'Dhaka', 'Sylhet', 'Chattogram', 'Sreemangal', 'Bandarban', 'Rangamati', 'Khulna'] as const;

export interface CityOption {
  city: string;
  /** Active listings there; null when only the offline fallback is known. */
  count: number | null;
  cover: string | null;
}

/** Cities with listings, most listings first. Null/empty input (request failed) gives the fallback names. */
export function cityOptions(rows: CitySummary[] | null | undefined): CityOption[] {
  const live = (rows ?? []).filter(r => r && r.city && r.count > 0);
  if (live.length === 0) return DESTINATION_CITIES.map(city => ({ city, count: null, cover: null }));
  return live
    .map(r => ({ city: r.city, count: r.count, cover: r.cover ?? null }))
    .sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || a.city.localeCompare(b.city));
}

/** City chips for the filter sheet: top `limit`, plus the selected city when it is further down. */
export function cityChips(options: CityOption[], selected: string | undefined, limit = 12): string[] {
  const names = options.slice(0, limit).map(o => o.city);
  if (selected && !names.includes(selected)) names.push(selected);
  return names;
}

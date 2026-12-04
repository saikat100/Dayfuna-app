import { serviceApi } from '../api';
import { cityOptions, type CityOption } from '../lib/destinations';
import { useApi } from './useApi';

export interface Destination {
  city: string;
  /** Active listings there; null when only the offline fallback list is known. */
  total: number | null;
  /** Photo of one listing there. */
  thumbnail: string | null;
}

/** Cities from `GET /services/cities` (count and cover included); the built-in list only when the request fails. */
export function useCityOptions() {
  return useApi<CityOption[]>(async () => {
    try {
      return cityOptions(await serviceApi.getCities());
    } catch {
      return cityOptions(null);
    }
  }, []);
}

/** Home destination tiles. Offline fallback names have no photo or count, so they are not shown as tiles. */
export function useDestinations() {
  const q = useCityOptions();
  const data: Destination[] | null = q.data
    ? q.data.filter(c => c.count !== null).map(c => ({ city: c.city, total: c.count, thumbnail: c.cover }))
    : null;
  return { ...q, data };
}

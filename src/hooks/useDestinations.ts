import { serviceApi } from '../api';
import { DESTINATION_CITIES } from '../lib/destinations';
import { useApi } from './useApi';

export interface Destination {
  city: string;
  total: number;
  /** Photo of one listing there. */
  thumbnail: string | null;
}

/** One small request per city (limit 1) gives the live count and a cover photo. Cities with no listings are dropped. */
export function useDestinations() {
  return useApi<Destination[]>(async () => {
    const results = await Promise.all(
      DESTINATION_CITIES.map(async city => {
        try {
          const page = await serviceApi.getServices({ city, limit: 1 });
          return { city, total: page.meta.total, thumbnail: page.data[0]?.thumbnail ?? null };
        } catch {
          return { city, total: 0, thumbnail: null };
        }
      }),
    );
    return results.filter(d => d.total > 0).sort((a, b) => b.total - a.total);
  }, []);
}

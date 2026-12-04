import { request, requestPage } from './client';
import type {
  CitySummary,
  ISODate,
  PageParams,
  Paginated,
  PropertyType,
  Service,
  ServiceAvailability,
  ServiceBlock,
  ServiceInput,
} from '../types';

export type ServiceSortBy = 'price' | 'rating' | 'createdAt';

export interface ServiceQueryParams extends PageParams {
  /** Matches title, city and area. */
  search?: string;
  categoryId?: number;
  agencyId?: number;
  city?: string;
  area?: string;
  propertyType?: PropertyType;
  minGuests?: number;
  bedrooms?: number;
  /** Comma separated amenity keys; a listing must have all of them. */
  amenities?: string;
  minPrice?: number;
  maxPrice?: number;
  isFeatured?: boolean;
  /** Both together exclude listings booked or blocked in that range. */
  checkIn?: ISODate;
  checkOut?: ISODate;
  sortBy?: ServiceSortBy;
  sortOrder?: 'asc' | 'desc';
}

/** Drops undefined/empty values so they never reach the query string. */
export function cleanParams<T extends object>(params: T): Partial<T> {
  const out: Record<string, unknown> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') out[k] = v;
  });
  return out as Partial<T>;
}

export const getServices = (params: ServiceQueryParams = {}): Promise<Paginated<Service>> =>
  requestPage<Service>({ method: 'GET', url: '/services', params: cleanParams(params) });

export const getFeaturedServices = async (limit = 6): Promise<Service[]> => {
  const d = await request<Service[] | { data: Service[] }>({ method: 'GET', url: '/services/featured', params: { limit } });
  return Array.isArray(d) ? d : d?.data ?? [];
};

export const getServiceBySlug = (slug: string) =>
  request<Service>({ method: 'GET', url: `/services/slug/${encodeURIComponent(slug)}` });

export const getServiceById = (id: number) => request<Service>({ method: 'GET', url: `/services/${id}` });

/** Unavailable nights (bookings + host blocks) between `from` and `to`. */
export const getServiceAvailability = async (id: number, from: ISODate, to: ISODate): Promise<ServiceAvailability> => {
  const d = await request<Partial<ServiceAvailability>>({
    method: 'GET',
    url: `/services/${id}/availability`,
    params: { from, to },
  });
  return { unavailable: d.unavailable ?? [], minNights: d.minNights ?? 1, maxNights: d.maxNights ?? null };
};

// ─── Host (AGENCY) ────────────────────────────────────────────────────────────

export const createService = (data: ServiceInput) => request<Service>({ method: 'POST', url: '/services', data });

export const updateService = (id: number, data: ServiceInput) =>
  request<Service>({ method: 'PATCH', url: `/services/${id}`, data });

export const deleteService = (id: number) => request<unknown>({ method: 'DELETE', url: `/services/${id}` });

export type MyServicesStatus = 'active' | 'inactive' | 'all';

/** Host listings including paused ones (`GET /services/mine`). Each row carries `deactivatedByAdmin`. */
export const getMyServices = (params: PageParams & { status?: MyServicesStatus } = {}) =>
  requestPage<Service>({ method: 'GET', url: '/services/mine', params: cleanParams({ status: 'all', ...params }) });

/**
 * Pause or resume one of the host's own listings (`PATCH /services/:id/active`).
 * 403 `This listing was paused by Dayfuna. Contact support.` when an admin paused it.
 */
export const setServiceActive = (id: number, isActive: boolean) =>
  request<Service>({ method: 'PATCH', url: `/services/${id}/active`, data: { isActive } });

/** Cities that have active listings, with a count and a cover photo (`GET /services/cities`). */
export const getCities = async (): Promise<CitySummary[]> =>
  (await request<CitySummary[]>({ method: 'GET', url: '/services/cities' })) ?? [];

const dateOnly = (v: string): ISODate => String(v).slice(0, 10);

export const getServiceBlocks = async (id: number): Promise<ServiceBlock[]> => {
  const rows = await request<ServiceBlock[]>({ method: 'GET', url: `/services/${id}/blocks` });
  return (rows ?? []).map(b => ({ ...b, startDate: dateOnly(b.startDate), endDate: dateOnly(b.endDate) }));
};

export const createServiceBlock = (id: number, data: { startDate: ISODate; endDate: ISODate; reason?: string }) =>
  request<ServiceBlock>({ method: 'POST', url: `/services/${id}/blocks`, data });

export const deleteServiceBlock = (id: number, blockId: number) =>
  request<unknown>({ method: 'DELETE', url: `/services/${id}/blocks/${blockId}` });

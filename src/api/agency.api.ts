import { request, requestPage } from './client';
import { cleanParams } from './service.api';
import type { Agency, AgencyDashboard, Booking, BookingStatus, PageParams, Paginated } from '../types';

export interface AgencyQueryParams extends PageParams {
  search?: string;
  city?: string;
  country?: string;
  isVerified?: boolean;
  sortBy?: string;
}

export const getAgencies = (params: AgencyQueryParams = {}): Promise<Paginated<Agency>> =>
  requestPage<Agency>({ method: 'GET', url: '/agencies', params: cleanParams(params) });

export const getAgencyBySlug = (slug: string) =>
  request<Agency>({ method: 'GET', url: `/agencies/${encodeURIComponent(slug)}` });

// ─── Host (AGENCY) ────────────────────────────────────────────────────────────

export const getAgencyDashboard = () => request<AgencyDashboard>({ method: 'GET', url: '/agencies/dashboard' });

export const getAgencyBookings = (params: PageParams & { status?: BookingStatus } = {}): Promise<Paginated<Booking>> =>
  requestPage<Booking>({ method: 'GET', url: '/agencies/bookings', params: cleanParams(params) });

export const updateAgency = (id: number, data: Partial<Pick<Agency, 'name' | 'description' | 'logo' | 'coverImage' | 'address' | 'city' | 'country' | 'phone' | 'email' | 'website'>>) =>
  request<Agency>({ method: 'PUT', url: `/agencies/${id}`, data });

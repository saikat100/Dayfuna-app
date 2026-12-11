import { request } from './client';
import type { Agency, AgencyDashboard } from '../types';

export const getAgencyBySlug = (slug: string) =>
  request<Agency>({ method: 'GET', url: `/agencies/${encodeURIComponent(slug)}` });

// ─── Host (AGENCY) ────────────────────────────────────────────────────────────

export const getAgencyDashboard = () => request<AgencyDashboard>({ method: 'GET', url: '/agencies/dashboard' });

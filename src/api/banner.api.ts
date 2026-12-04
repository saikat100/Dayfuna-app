import { request } from './client';
import type { Banner } from '../types';

/** Active banners for the home screen (`HOME_HERO`, `HOME_MID`, `SERVICES_TOP`). */
export const getActiveBanners = async (): Promise<Banner[]> =>
  (await request<Banner[]>({ method: 'GET', url: '/banners/active' })) ?? [];

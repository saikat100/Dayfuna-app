import { request } from './client';
import type { ServiceCategory } from '../types';

export const getCategories = async (): Promise<ServiceCategory[]> =>
  (await request<ServiceCategory[]>({ method: 'GET', url: '/categories' })) ?? [];

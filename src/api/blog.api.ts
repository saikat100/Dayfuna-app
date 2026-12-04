import { request, requestPage } from './client';
import type { Blog, PageParams, Paginated } from '../types';

export const getBlogs = (params: PageParams = {}): Promise<Paginated<Blog>> =>
  requestPage<Blog>({ method: 'GET', url: '/blogs', params });

export const getBlogBySlug = (slug: string) => request<Blog>({ method: 'GET', url: `/blogs/${encodeURIComponent(slug)}` });

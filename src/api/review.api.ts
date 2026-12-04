import { request, requestPage } from './client';
import type { PageParams, Paginated, Review } from '../types';

export const getServiceReviews = (serviceId: number, params: PageParams = {}): Promise<Paginated<Review>> =>
  requestPage<Review>({ method: 'GET', url: `/reviews/services/${serviceId}`, params });

export const getAgencyReviews = (agencyId: number, params: PageParams = {}): Promise<Paginated<Review>> =>
  requestPage<Review>({ method: 'GET', url: `/reviews/agencies/${agencyId}`, params });

/** Guest, for their COMPLETED booking. `rating` is an integer 1-5. */
export const createReview = (bookingId: number, body: { rating: number; comment?: string }) =>
  request<Review>({ method: 'POST', url: `/reviews/bookings/${bookingId}`, data: body });

/** Host reply (1-1000 characters). */
export const replyToReview = (reviewId: number, reply: string) =>
  request<Review>({ method: 'PATCH', url: `/reviews/${reviewId}/reply`, data: { reply } });

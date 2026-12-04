import { request, requestPage } from './client';
import { cleanParams } from './service.api';
import type { Booking, BookingStatus, ISODate, PageParams, Paginated } from '../types';

export interface BookingQueryParams extends PageParams {
  status?: BookingStatus;
  serviceId?: number;
  agencyId?: number;
  /** Matches booking number, guest name and listing title (hosts). */
  search?: string;
  sortBy?: 'createdAt' | 'checkIn' | 'totalAmount';
  sortOrder?: 'asc' | 'desc';
}

export interface CreateBookingInput {
  serviceId: number;
  /** Required for APARTMENT / HOUSE / HOTEL_ROOM: `YYYY-MM-DD`. */
  checkIn?: ISODate;
  checkOut?: ISODate;
  guests?: number;
  notes?: string;
  /** Legacy non-stay listings. */
  scheduledDate?: string;
}

/** Role-scoped: a guest sees their own bookings, a host their agency's. */
export const getBookings = (params: BookingQueryParams = {}): Promise<Paginated<Booking>> =>
  requestPage<Booking>({ method: 'GET', url: '/bookings', params: cleanParams(params) });

export const getBookingById = (id: number) => request<Booking>({ method: 'GET', url: `/bookings/${id}` });

/** Guest only. 409 means the dates were taken; 422 carries field errors. */
export const createBooking = (data: CreateBookingInput) => request<Booking>({ method: 'POST', url: '/bookings', data });

/**
 * Guest: CANCELLED. Host: CONFIRMED, REJECTED/CANCELLED, IN_PROGRESS, COMPLETED.
 * `reason` is sent as `cancellationReason`.
 */
export const updateBookingStatus = (id: number, status: BookingStatus, reason?: string) =>
  request<Booking>({
    method: 'PATCH',
    url: `/bookings/${id}/status`,
    data: reason ? { status, cancellationReason: reason } : { status },
  });

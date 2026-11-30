import apiClient from './client';
import type { Booking } from '../types';

export const createBooking = async (data: {
  serviceId: number;
  notes?: string;
  scheduledDate?: string;
}): Promise<Booking> => {
  const res = await apiClient.post('/bookings', data);
  return res.data?.data;
};

export const updateBookingStatus = async (id: number, status: string, reason?: string): Promise<Booking> => {
  const res = await apiClient.patch(`/bookings/${id}/status`, { status, cancellationReason: reason });
  return res.data?.data;
};

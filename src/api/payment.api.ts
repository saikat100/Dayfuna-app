import { request } from './client';
import type { Payment, PaymentMethod } from '../types';

export const getMyPayments = async (): Promise<Payment[]> =>
  (await request<Payment[]>({ method: 'GET', url: '/payments/my' })) ?? [];

export const getPaymentByBooking = (bookingId: number) =>
  request<Payment | null>({ method: 'GET', url: `/payments/bookings/${bookingId}` });

/** Records a payment (Dayfuna takes no online payment yet; this logs an offline one). */
export const createPayment = (bookingId: number, body: { method: PaymentMethod; transactionId?: string }) =>
  request<Payment>({ method: 'POST', url: `/payments/bookings/${bookingId}`, data: body });

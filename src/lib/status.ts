import type { BookingStatus, PaymentStatus } from '../types';

/** Semantic tone, resolved to colours by the Badge component (never by hex here). */
export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'accent' | 'action';

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  PENDING: 'Awaiting host',
  CONFIRMED: 'Confirmed',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
  REJECTED: 'Declined',
};

export const BOOKING_STATUS_TONE: Record<BookingStatus, Tone> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  IN_PROGRESS: 'info',
  COMPLETED: 'neutral',
  CANCELLED: 'danger',
  REFUNDED: 'neutral',
  REJECTED: 'danger',
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: 'Payment pending',
  PAID: 'Paid',
  COMPLETED: 'Paid',
  FAILED: 'Payment failed',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partly refunded',
};

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, Tone> = {
  PENDING: 'warning',
  PAID: 'success',
  COMPLETED: 'success',
  FAILED: 'danger',
  REFUNDED: 'neutral',
  PARTIALLY_REFUNDED: 'neutral',
};

export function bookingStatusLabel(status?: string | null): string {
  return BOOKING_STATUS_LABEL[status as BookingStatus] ?? 'Unknown';
}

export function bookingStatusTone(status?: string | null): Tone {
  return BOOKING_STATUS_TONE[status as BookingStatus] ?? 'neutral';
}

/** Statuses that still hold the dates. */
export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ['PENDING', 'CONFIRMED', 'IN_PROGRESS'];

/**
 * What a guest may do next. Mirrors the API: a guest can cancel only a request
 * that is still PENDING (422 otherwise). A CONFIRMED booking is changed by
 * talking to the host, who can cancel it.
 */
export function guestBookingActions(status: BookingStatus): {
  canCancel: boolean;
  /** CONFIRMED: cancelling is up to the host, so the app points to the chat instead of a Cancel button. */
  mustContactHostToCancel: boolean;
  canReview: boolean;
  canUpload: boolean;
} {
  return {
    canCancel: status === 'PENDING',
    mustContactHostToCancel: status === 'CONFIRMED',
    canReview: status === 'COMPLETED',
    canUpload: status === 'PENDING' || status === 'CONFIRMED' || status === 'IN_PROGRESS',
  };
}

/** What a host may do next: the statuses they can move a booking to (declining is CANCELLED with a reason). */
export function hostNextStatuses(status: BookingStatus): BookingStatus[] {
  switch (status) {
    case 'PENDING':
      return ['CONFIRMED', 'CANCELLED'];
    case 'CONFIRMED':
      return ['IN_PROGRESS', 'CANCELLED'];
    case 'IN_PROGRESS':
      return ['COMPLETED', 'CANCELLED'];
    default:
      return [];
  }
}

import type { Booking, BookingStatus } from '../../types';

export type StepState = 'done' | 'current' | 'upcoming' | 'failed';

export interface TimelineStep {
  key: string;
  label: string;
  state: StepState;
  /** ISO datetime when the step happened, if known. */
  at?: string | null;
  note?: string | null;
}

const ORDER: BookingStatus[] = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];
const LABEL: Record<string, string> = {
  PENDING: 'Request sent',
  CONFIRMED: 'Host confirmed',
  IN_PROGRESS: 'Stay in progress',
  COMPLETED: 'Stay completed',
};

/**
 * Progress for a booking. Normal path: sent, confirmed, in progress, completed.
 * Cancelled / declined / refunded bookings end in a failed step after the point they reached.
 */
export function timelineSteps(b: Pick<Booking, 'status' | 'createdAt' | 'cancelledAt' | 'completedAt' | 'cancellationReason'>): TimelineStep[] {
  const { status } = b;
  if (status === 'CANCELLED' || status === 'REJECTED' || status === 'REFUNDED') {
    const label = status === 'CANCELLED' ? 'Cancelled' : status === 'REJECTED' ? 'Declined by host' : 'Refunded';
    return [
      { key: 'PENDING', label: LABEL.PENDING, state: 'done', at: b.createdAt },
      { key: status, label, state: 'failed', at: b.cancelledAt ?? null, note: b.cancellationReason ?? null },
    ];
  }
  const idx = Math.max(0, ORDER.indexOf(status));
  return ORDER.map((s, i) => ({
    key: s,
    label: LABEL[s],
    state: i < idx ? 'done' : i === idx ? (s === 'COMPLETED' ? 'done' : 'current') : 'upcoming',
    at: s === 'PENDING' ? b.createdAt : s === 'COMPLETED' && i === idx ? b.completedAt ?? null : null,
  }));
}

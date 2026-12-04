import {
  BOOKING_STATUS_LABEL,
  BOOKING_STATUS_TONE,
  bookingStatusLabel,
  bookingStatusTone,
  guestBookingActions,
  hostNextStatuses,
} from '../status';
import type { BookingStatus } from '../../types';

const ALL: BookingStatus[] = ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REFUNDED', 'REJECTED'];

describe('booking status', () => {
  it('has a label and tone for every status', () => {
    ALL.forEach(s => {
      expect(BOOKING_STATUS_LABEL[s]).toBeTruthy();
      expect(BOOKING_STATUS_TONE[s]).toBeTruthy();
    });
  });
  it('uses host-facing wording and tolerates unknown values', () => {
    expect(bookingStatusLabel('PENDING')).toBe('Awaiting host');
    expect(bookingStatusLabel('REJECTED')).toBe('Declined');
    expect(bookingStatusLabel('???')).toBe('Unknown');
    expect(bookingStatusTone('CONFIRMED')).toBe('success');
    expect(bookingStatusTone(undefined)).toBe('neutral');
  });
  it('limits guest actions by status', () => {
    expect(guestBookingActions('PENDING')).toMatchObject({ canCancel: true, canReview: false });
    expect(guestBookingActions('COMPLETED')).toMatchObject({ canCancel: false, canReview: true });
    expect(guestBookingActions('CANCELLED')).toEqual({ canCancel: false, canReview: false, canUpload: false });
  });
  it('lists host transitions', () => {
    expect(hostNextStatuses('PENDING')).toEqual(['CONFIRMED', 'REJECTED']);
    expect(hostNextStatuses('IN_PROGRESS')).toEqual(['COMPLETED']);
    expect(hostNextStatuses('COMPLETED')).toEqual([]);
  });
});

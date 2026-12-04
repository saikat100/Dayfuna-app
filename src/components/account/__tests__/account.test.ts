import { notificationTarget } from '../notificationTarget';

describe('notificationTarget', () => {
  it('opens the booking for guests and the host booking for hosts', () => {
    const n = { type: 'BOOKING_CONFIRMED', data: { bookingId: 928 } };
    expect(notificationTarget(n, false)).toEqual({ name: 'BookingDetail', params: { bookingId: 928 } });
    expect(notificationTarget(n, true)).toEqual({ name: 'HostBookingDetail', params: { bookingId: 928 } });
  });
  it('opens a chat when the payload has one', () => {
    expect(notificationTarget({ type: 'NEW_MESSAGE', data: { chatId: 5 } }, false)).toEqual({ name: 'Thread', params: { chatId: 5 } });
  });
  it('has no destination without ids', () => {
    expect(notificationTarget({ type: 'REVIEW_REPLY', data: { reviewId: 3 } }, false)).toBeNull();
    expect(notificationTarget({ type: 'X', data: null }, false)).toBeNull();
  });
  it('sends host review replies to host reviews', () => {
    expect(notificationTarget({ type: 'REVIEW_REPLY', data: { reviewId: 3 } }, true)).toEqual({ name: 'HostReviews', params: {} });
  });
});

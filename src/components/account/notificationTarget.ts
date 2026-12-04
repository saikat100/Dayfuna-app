import type { RootStackParamList } from '../../navigation/types';
import type { AppNotification } from '../../types';

export type NotificationTarget = { name: keyof RootStackParamList; params: object } | null;

/** Where a notification should take the user (guest or host side), or null when it has no destination. */
export function notificationTarget(n: Pick<AppNotification, 'type' | 'data'>, hostMode: boolean): NotificationTarget {
  const bookingId = Number(n.data?.bookingId);
  if (Number.isFinite(bookingId) && bookingId > 0) {
    return hostMode ? { name: 'HostBookingDetail', params: { bookingId } } : { name: 'BookingDetail', params: { bookingId } };
  }
  const chatId = Number(n.data?.chatId);
  if (Number.isFinite(chatId) && chatId > 0) return { name: 'Thread', params: { chatId } };
  if (n.type === 'REVIEW_REPLY' && hostMode) return { name: 'HostReviews', params: {} };
  return null;
}

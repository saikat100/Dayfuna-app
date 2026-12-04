import type { Chat, ChatMessage } from '../../types';

export type Side = 'USER' | 'AGENCY';

/**
 * Unread messages in one chat. The API's per-chat `unreadCount` wins; the
 * newest-message check is only the fallback for an older response.
 */
export function unreadOf(chat: Pick<Chat, 'lastMessage' | 'unreadCount'>, mySide: Side): number {
  if (typeof chat.unreadCount === 'number') return Math.max(0, chat.unreadCount);
  const m = chat.lastMessage;
  return m && !m.isRead && m.senderType !== mySide ? 1 : 0;
}

/** True when the chat has anything unread. */
export function isUnread(chat: Pick<Chat, 'lastMessage' | 'unreadCount'>, mySide: Side): boolean {
  return unreadOf(chat, mySide) > 0;
}

/** Messages-tab badge: unread messages across all chats. */
export function totalUnread(chats: Array<Pick<Chat, 'lastMessage' | 'unreadCount'>>, mySide: Side): number {
  return chats.reduce((sum, c) => sum + unreadOf(c, mySide), 0);
}

/** Who the conversation is with. Host chats carry the guest's `user`; the booking number is only a fallback. */
export function chatCounterpart(chat: Chat, mySide: Side): { name: string; logo?: string | null } {
  if (mySide === 'USER') return { name: chat.agency?.name ?? 'Host', logo: chat.agency?.logo };
  if (chat.user?.name) return { name: chat.user.name, logo: chat.user.avatar };
  return { name: chat.booking?.bookingNumber ? `Guest ${chat.booking.bookingNumber}` : 'Guest' };
}

/** One-line preview for the inbox row. */
export function lastMessagePreview(m: ChatMessage | null | undefined, mySide: Side): string {
  if (!m) return 'No messages yet. Say hello.';
  const text = (m.content ?? '').trim() || (m.fileUrl ? 'Sent an attachment' : '');
  return m.senderType === mySide ? `You: ${text}` : text;
}

/** Newest activity first (API order is not guaranteed). */
export function sortChats(chats: Chat[]): Chat[] {
  const t = (c: Chat) => new Date(c.lastMessage?.createdAt ?? c.updatedAt ?? c.createdAt).getTime();
  return [...chats].sort((a, b) => t(b) - t(a));
}

import type { Chat, ChatMessage } from '../../types';

export type Side = 'USER' | 'AGENCY';

/** True when the newest message is from the other side and still unread. */
export function isUnread(chat: Pick<Chat, 'lastMessage'>, mySide: Side): boolean {
  const m = chat.lastMessage;
  return !!m && !m.isRead && m.senderType !== mySide;
}

/** Who the conversation is with. Host chats do not include the guest's name yet, so they fall back to the booking number. */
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

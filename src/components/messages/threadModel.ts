import { formatDay, toISODate } from '../../lib/dates';
import type { ChatMessage } from '../../types';

export type LocalState = 'sending' | 'failed';

/** A message in the thread, possibly not yet confirmed by the server. */
export interface ThreadMessage extends ChatMessage {
  localState?: LocalState;
}

export type ThreadItem =
  | { kind: 'message'; key: string; message: ThreadMessage; mine: boolean; startsGroup: boolean; endsGroup: boolean }
  | { kind: 'day'; key: string; label: string };

const GROUP_GAP_MS = 5 * 60 * 1000;

/** `Today`, `Yesterday`, or `Fri, 12 Dec 2026`. */
export function dayLabel(iso: string, now: Date = new Date()): string {
  const d = new Date(iso);
  const dayKey = toISODate(d);
  const today = toISODate(now);
  const yesterday = toISODate(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  if (dayKey === today) return 'Today';
  if (dayKey === yesterday) return 'Yesterday';
  return formatDay(dayKey, true);
}

/**
 * Turns messages (newest first, as the API returns them) into rows for an
 * inverted FlatList: grouped by sender within 5 minutes, with a day separator
 * above the first message of each day. Output is newest first as well.
 */
export function buildThreadItems(newestFirst: ThreadMessage[], mySide: ChatMessage['senderType'], now: Date = new Date()): ThreadItem[] {
  const out: ThreadItem[] = [];
  for (let i = 0; i < newestFirst.length; i++) {
    const m = newestFirst[i];
    const older = newestFirst[i + 1];
    const newer = newestFirst[i - 1];
    const sameGroup = (a?: ThreadMessage, b?: ThreadMessage) =>
      !!a && !!b && a.senderType === b.senderType && toISODate(new Date(a.createdAt)) === toISODate(new Date(b.createdAt)) &&
      Math.abs(new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) <= GROUP_GAP_MS;
    out.push({
      kind: 'message',
      key: m.localState ? `local-${m.id}` : `m-${m.id}`,
      message: m,
      mine: m.senderType === mySide,
      startsGroup: !sameGroup(m, older),
      endsGroup: !sameGroup(m, newer),
    });
    const sameDay = older && toISODate(new Date(older.createdAt)) === toISODate(new Date(m.createdAt));
    if (!sameDay) out.push({ kind: 'day', key: `day-${toISODate(new Date(m.createdAt))}`, label: dayLabel(m.createdAt, now) });
  }
  return out;
}

/**
 * Merge a freshly fetched first page into the current list: server messages
 * replace everything, then still-unconfirmed local messages stay on top.
 */
export function mergeServerPage(current: ThreadMessage[], serverPage: ChatMessage[]): ThreadMessage[] {
  const serverIds = new Set(serverPage.map(m => m.id));
  const olderLoaded = current.filter(m => !m.localState && !serverIds.has(m.id) && new Date(m.createdAt) < new Date(serverPage[serverPage.length - 1]?.createdAt ?? 0));
  const pending = current.filter(m => m.localState);
  return [...pending, ...serverPage, ...olderLoaded];
}

/** `6:52 PM` in the device's local time. */
export function messageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const h = d.getHours();
  return `${((h + 11) % 12) + 1}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

/** The other person in a conversation, read from the newest message they sent (the API has no chat-level host user id). */
export function findCounterpart(newestFirst: ChatMessage[], mySide: ChatMessage['senderType']): { id: number; name: string } | null {
  const m = newestFirst.find(x => x.senderType !== mySide && (x.senderId ?? x.sender?.id) != null);
  if (!m) return null;
  return { id: (m.senderId ?? m.sender?.id) as number, name: m.sender?.name ?? '' };
}

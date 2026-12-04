import type { Chat, ChatMessage } from '../../../types';
import { chatCounterpart, isUnread, lastMessagePreview, sortChats } from '../chatModel';
import { buildThreadItems, dayLabel, mergeServerPage, messageTime, type ThreadMessage } from '../threadModel';

const NOW = new Date(2026, 11, 5, 12, 0, 0);
const at = (day: number, h: number, m: number) => new Date(2026, 11, day, h, m).toISOString();
const msg = (id: number, who: 'USER' | 'AGENCY', iso: string, over: Partial<ThreadMessage> = {}): ThreadMessage =>
  ({ id, senderType: who, content: `m${id}`, isRead: false, createdAt: iso, ...over }) as ThreadMessage;

describe('buildThreadItems', () => {
  it('groups same-sender messages within 5 minutes and adds a day separator', () => {
    // newest first
    const items = buildThreadItems([msg(3, 'USER', at(5, 9, 3)), msg(2, 'USER', at(5, 9, 1)), msg(1, 'AGENCY', at(4, 20, 0))], 'USER', NOW);
    const kinds = items.map(i => (i.kind === 'day' ? `day:${i.label}` : `m${i.message.id}`));
    expect(kinds).toEqual(['m3', 'm2', 'day:Today', 'm1', 'day:Yesterday']);
    const m3 = items[0];
    const m2 = items[1];
    if (m3.kind !== 'message' || m2.kind !== 'message') throw new Error('shape');
    expect(m3).toMatchObject({ mine: true, endsGroup: true, startsGroup: false });
    expect(m2).toMatchObject({ startsGroup: true, endsGroup: false });
  });

  it('splits groups when the gap is over 5 minutes or the sender changes', () => {
    const items = buildThreadItems([msg(2, 'USER', at(5, 9, 20)), msg(1, 'USER', at(5, 9, 0))], 'USER', NOW);
    const ms = items.filter(i => i.kind === 'message');
    expect(ms.every(m => m.kind === 'message' && m.startsGroup && m.endsGroup)).toBe(true);
  });

  it('labels days', () => {
    expect(dayLabel(at(5, 1, 0), NOW)).toBe('Today');
    expect(dayLabel(at(4, 1, 0), NOW)).toBe('Yesterday');
    expect(dayLabel(at(1, 1, 0), NOW)).toBe('Tue, 1 Dec 2026');
    expect(messageTime(at(5, 18, 52))).toBe('6:52 PM');
  });
});

describe('mergeServerPage', () => {
  it('keeps unsent local messages on top and older loaded pages below', () => {
    const local = msg(-1, 'USER', at(5, 10, 0), { localState: 'sending' });
    const older = msg(1, 'AGENCY', at(1, 10, 0));
    const current: ThreadMessage[] = [local, msg(5, 'AGENCY', at(5, 9, 0)), older];
    const merged = mergeServerPage(current, [msg(6, 'AGENCY', at(5, 9, 30)), msg(5, 'AGENCY', at(5, 9, 0, ), { isRead: true })]);
    expect(merged.map(m => m.id)).toEqual([-1, 6, 5, 1]);
    expect(merged.find(m => m.id === 5)?.isRead).toBe(true);
  });
});

describe('chat helpers', () => {
  const last = (over: Partial<ChatMessage> = {}): ChatMessage => ({ id: 1, senderType: 'AGENCY', content: 'Welcome!', isRead: false, createdAt: at(5, 9, 0), ...over });
  const chat = (over: Partial<Chat> = {}): Chat => ({ id: 1, bookingId: 9, userId: 1, agencyId: 2, isActive: true, createdAt: at(1, 1, 0), updatedAt: at(1, 1, 0), agency: { id: 2, name: 'Farhana' }, booking: { id: 9, bookingNumber: 'DFN-1', status: 'CONFIRMED', service: { id: 1, title: 'Flat' } }, lastMessage: last(), ...over });

  it('detects unread from the other side only', () => {
    expect(isUnread(chat(), 'USER')).toBe(true);
    expect(isUnread(chat(), 'AGENCY')).toBe(false);
    expect(isUnread(chat({ lastMessage: last({ isRead: true }) }), 'USER')).toBe(false);
    expect(isUnread(chat({ lastMessage: null }), 'USER')).toBe(false);
  });
  it('names the other party', () => {
    expect(chatCounterpart(chat(), 'USER').name).toBe('Farhana');
    expect(chatCounterpart(chat(), 'AGENCY').name).toBe('Guest DFN-1');
    expect(chatCounterpart(chat({ user: { id: 1, name: 'Tariq' } }), 'AGENCY').name).toBe('Tariq');
  });
  it('previews the last message', () => {
    expect(lastMessagePreview(last(), 'USER')).toBe('Welcome!');
    expect(lastMessagePreview(last({ senderType: 'USER' }), 'USER')).toBe('You: Welcome!');
    expect(lastMessagePreview(null, 'USER')).toMatch(/No messages/);
  });
  it('sorts by latest activity', () => {
    const a = chat({ id: 1, lastMessage: last({ createdAt: at(2, 1, 0) }) });
    const b = chat({ id: 2, lastMessage: last({ createdAt: at(3, 1, 0) }) });
    expect(sortChats([a, b]).map(c => c.id)).toEqual([2, 1]);
  });
});

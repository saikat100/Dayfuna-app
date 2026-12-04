import { ApiError } from '../../api/errors';
import {
  COMMUNITY_RULES_LONG,
  COMMUNITY_RULES_SHORT,
  MAX_REPORT_DETAILS,
  REPORT_REASONS,
  buildReport,
  chatBlockBanner,
  chatBlockFromError,
  reportErrorOutcome,
  reportTitle,
} from '../moderation';

const http = (status: number, message: string) => new ApiError(message, { status });

describe('report payload', () => {
  it('offers exactly the API reasons', () => {
    expect(REPORT_REASONS.map(r => r.value)).toEqual(['SPAM', 'HARASSMENT', 'INAPPROPRIATE', 'SCAM', 'OTHER']);
  });
  it('trims details, drops them when empty and caps them at 1000', () => {
    expect(buildReport('MESSAGE', 5, 'SPAM', '   ')).toEqual({ targetType: 'MESSAGE', targetId: 5, reason: 'SPAM' });
    expect(buildReport('USER', 2, 'SCAM', '  pays off-site  ').details).toBe('pays off-site');
    expect(buildReport('REVIEW', 2, 'OTHER', 'x'.repeat(1500)).details).toHaveLength(MAX_REPORT_DETAILS);
  });
  it('names what is reported', () => {
    expect(reportTitle('SERVICE')).toBe('Report this listing');
    expect(reportTitle('USER')).toBe('Report this user');
  });
});

describe('report errors', () => {
  it('treats 409 as already on file', () => {
    expect(reportErrorOutcome(http(409, 'x'), 'REVIEW')).toEqual({ done: true, message: 'You already reported this review. Our team is looking at it.' });
  });
  it('maps 403, 404 and 422 to plain messages', () => {
    expect(reportErrorOutcome(http(403, 'x'), 'MESSAGE')).toEqual({ done: false, message: "You can't report this message." });
    expect(reportErrorOutcome(http(404, 'x'), 'SERVICE')).toEqual({ done: false, message: 'This listing is no longer available.' });
    expect(reportErrorOutcome(http(422, 'You cannot report yourself'), 'USER')).toEqual({ done: false, message: 'You cannot report yourself' });
  });
  it('keeps network wording for anything else', () => {
    expect(reportErrorOutcome(new ApiError('No connection. Check your internet and try again.', { kind: 'network' }), 'USER').done).toBe(false);
  });
});

describe('blocked chats', () => {
  it('reads who closed the conversation from the 403 message', () => {
    expect(chatBlockFromError(http(403, 'You blocked this user. Unblock them to send messages.'))).toBe('blockedByMe');
    expect(chatBlockFromError(http(403, "You can't message this user"))).toBe('blockedMe');
  });
  it('ignores other failures, including other 403s', () => {
    expect(chatBlockFromError(http(403, 'You do not have access to this chat'))).toBe('none');
    expect(chatBlockFromError(http(500, 'x'))).toBe('none');
    expect(chatBlockFromError(new Error('boom'))).toBe('none');
  });
  it('words the banner', () => {
    expect(chatBlockBanner('blockedByMe', 'Farhana')).toBe('You blocked Farhana. Unblock them to send messages.');
    expect(chatBlockBanner('blockedMe', null)).toBe("You can't message this user.");
    expect(chatBlockBanner('none')).toBe('');
  });
});

describe('community rules', () => {
  it('say no objectionable content', () => {
    expect(COMMUNITY_RULES_SHORT).toMatch(/No objectionable content/);
    expect(COMMUNITY_RULES_LONG).toContain(COMMUNITY_RULES_SHORT);
    expect(COMMUNITY_RULES_LONG).toMatch(/report/i);
  });
});

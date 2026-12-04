// Report and block rules (App Store guideline 1.2). Pure so they are unit tested.

import { toApiError } from '../api/errors';
import type { ReportReason, ReportTargetType } from '../types';

export interface ReasonOption {
  value: ReportReason;
  label: string;
  hint: string;
}

export const REPORT_REASONS: ReasonOption[] = [
  { value: 'SPAM', label: 'Spam', hint: 'Ads, repeated or irrelevant content' },
  { value: 'HARASSMENT', label: 'Harassment or abuse', hint: 'Threats, insults or hate' },
  { value: 'INAPPROPRIATE', label: 'Inappropriate content', hint: 'Sexual, violent or otherwise objectionable' },
  { value: 'SCAM', label: 'Scam or fraud', hint: 'Asking for money outside Dayfuna, fake listing' },
  { value: 'OTHER', label: 'Something else', hint: 'Tell us more below' },
];

export const MAX_REPORT_DETAILS = 1000;

export const TARGET_NOUN: Record<ReportTargetType, string> = {
  MESSAGE: 'message',
  REVIEW: 'review',
  USER: 'user',
  SERVICE: 'listing',
};

/** Sheet title: `Report this listing`. */
export function reportTitle(type: ReportTargetType): string {
  return `Report this ${TARGET_NOUN[type]}`;
}

/** Payload for `POST /reports`: trims details and drops them when empty. */
export function buildReport(
  targetType: ReportTargetType,
  targetId: number,
  reason: ReportReason,
  details: string,
): { targetType: ReportTargetType; targetId: number; reason: ReportReason; details?: string } {
  const d = details.trim().slice(0, MAX_REPORT_DETAILS);
  return { targetType, targetId, reason, ...(d ? { details: d } : {}) };
}

export interface ReportOutcome {
  /** The report is on file (new, or an earlier one is still open). */
  done: boolean;
  message: string;
}

/** Friendly result for a failed `POST /reports`. 409 counts as done: it is already with the team. */
export function reportErrorOutcome(e: unknown, type: ReportTargetType): ReportOutcome {
  const err = toApiError(e);
  const noun = TARGET_NOUN[type];
  if (err.status === 409) return { done: true, message: `You already reported this ${noun}. Our team is looking at it.` };
  if (err.status === 403) return { done: false, message: `You can't report this ${noun}.` };
  if (err.status === 404) return { done: false, message: `This ${noun} is no longer available.` };
  if (err.status === 422) return { done: false, message: err.message };
  return { done: false, message: err.message };
}

export const REPORT_THANKS = 'Thanks for telling us. Our team will review it.';

// ─── Chat blocks ─────────────────────────────────────────────────────────────

export type ChatBlockState = 'none' | 'blockedByMe' | 'blockedMe';

/** What a 403 from `POST /chats/:id/messages` means, or `none` when it is another failure. */
export function chatBlockFromError(e: unknown): ChatBlockState {
  const err = toApiError(e);
  if (err.status !== 403) return 'none';
  if (/you blocked this user/i.test(err.message)) return 'blockedByMe';
  if (/can'?t message this user/i.test(err.message)) return 'blockedMe';
  return 'none';
}

/** Banner copy for a blocked conversation. */
export function chatBlockBanner(state: ChatBlockState, name?: string | null): string {
  const who = name?.trim() || 'this user';
  if (state === 'blockedByMe') return `You blocked ${who}. Unblock them to send messages.`;
  if (state === 'blockedMe') return `You can't message ${who}.`;
  return '';
}

// ─── Community rules (shown at sign-up and in Terms / Support / Settings / About) ──

export const COMMUNITY_RULES_TITLE = 'Community rules';
export const COMMUNITY_RULES_SHORT = 'No objectionable content. Spam, harassment, scams and sexual, violent or illegal content are not allowed.';
export const COMMUNITY_RULES_LONG = `${COMMUNITY_RULES_SHORT} This covers messages, reviews, listings and profiles. You can report content and block people anywhere in the app. Dayfuna may remove content and suspend accounts that break these rules.`;

import { request } from './client';
import type { ReportReason, ReportTargetType } from '../types';

export interface ReportInput {
  targetType: ReportTargetType;
  targetId: number;
  reason: ReportReason;
  /** Optional, up to 1000 characters. */
  details?: string;
}

/**
 * Report a message, review, user or listing (`POST /reports`, App Store guideline 1.2).
 * 403/404 target not reachable, 409 already reported (still open), 422 own content.
 */
export const createReport = (body: ReportInput) => request<{ id: number }>({ method: 'POST', url: '/reports', data: body });

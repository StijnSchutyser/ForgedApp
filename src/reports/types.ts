import type { Comparison } from '../progress/compare';
import type { Feel } from '../progress/feel';

export const MESSAGE_MAX = 1000;

/** The numbers of a report, as they were when it was sent. Saved reports keep this shape, so only add to it. */
export type ReportContent = { comparison: Comparison; feel: Feel };

/** A row of public.client_reports, without the client. */
export type Report = {
  id: string;
  /** null once the trainer deleted their account. */
  trainer_id: string | null;
  trainer_name: string | null;
  message: string | null;
  content: ReportContent;
  created_at: string;
};

export const senderName = (report: Report) => report.trainer_name ?? 'je Personal Trainer';

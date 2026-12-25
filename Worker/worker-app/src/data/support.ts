import { t } from '../i18n';
import type { ChatMessage } from './job';

export const ADMIN_SUPPORT_NAME = 'Apna Mistri Admin Support';

/** What a support query can be about, in the order shown. */
export const SUPPORT_CATEGORIES = [
  'Job-related issues',
  'Payment & earnings',
  'Account & profile',
  'Customer-related issues',
  'Safety & security',
  'App & technical issues',
  'Other',
] as const;

export type SupportCategory = (typeof SUPPORT_CATEGORIES)[number];

export const SUPPORT_DETAILS_LIMIT = 500;

/** What the worker sends to Admin. */
export type SupportQueryDraft = { category: SupportCategory; details: string };

/** Admin receives a query first, and its chat only exists once Admin has accepted it. */
export type SupportStatus = 'sending' | 'submitted' | 'accepted';

export type SupportQuery = SupportQueryDraft & {
  id: string;
  status: SupportStatus;
  /** Given by the server. Screens leave it out when there is none. */
  referenceId: string | null;
  submittedAt: number;
  /** The chat with Admin, empty until the query is accepted. */
  messages: ChatMessage[];
};

/** "Payment & earnings ▪ SUP-12345" */
export const describeQuery = ({
  category,
  referenceId,
}: Pick<SupportQuery, 'category' | 'referenceId'>) =>
  referenceId ? `${t(category)} ▪ ${referenceId}` : t(category);

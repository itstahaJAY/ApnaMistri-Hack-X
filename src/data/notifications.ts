import type { BookingType } from './bookingType';

export type NotificationKind =
  | 'scheduledRequest'
  | 'urgentRequest'
  | 'counteroffer'
  | 'priceAgreed'
  | 'bookingConfirmed'
  | 'scheduleAccepted'
  | 'schedulePending'
  | 'requestEnded'
  | 'message'
  | 'jobStarted'
  | 'jobConfirmed'
  | 'supportAccepted'
  | 'supportMessage';

/** One line of a notification: plain text, or pieces where some are emphasised. */
export type NotificationLine = {
  text: string | { text: string; strong?: boolean }[];
  strong?: boolean;
  pin?: boolean;
};

export type AppNotification = {
  id: string;
  section: 'today' | 'earlier';
  kind: NotificationKind;
  /** Null when it is from Admin Support, not about a booking. */
  bookingType: BookingType | null;
  title: string;
  time: string;
  lines: NotificationLine[];
  action: string;
  /** Request, booking or support query the action opens. */
  targetId: string;
  unread: boolean;
};

export const isSupportKind = (kind: NotificationKind) =>
  kind === 'supportAccepted' || kind === 'supportMessage';

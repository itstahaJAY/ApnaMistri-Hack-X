import type { BookingType } from './bookingType';
import { requestedTime, sampleRequests } from './requests';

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

const [scheduled, urgent, countered] = sampleRequests;

/** BACKEND(sample-data): replace with the API response. */
export const sampleNotifications: AppNotification[] = [
  {
    id: 'scheduled-request',
    section: 'today',
    kind: 'scheduledRequest',
    bookingType: 'scheduled',
    title: 'New scheduled booking request',
    time: '10m ago',
    lines: [
      { text: `${scheduled.service} ▪ ${requestedTime(scheduled.slot)}`, strong: true },
      { text: scheduled.location, pin: true },
      { text: scheduled.description },
    ],
    action: 'View request',
    targetId: scheduled.id,
    unread: true,
  },
  {
    id: 'urgent-request',
    section: 'today',
    kind: 'urgentRequest',
    bookingType: 'urgent',
    title: 'New urgent booking request',
    time: '25m ago',
    lines: [
      { text: 'Emergency Plumber ▪ DHA Phase 5, Lahore', strong: true },
      {
        text: [
          { text: 'Estimated price: ' },
          { text: 'PKR 2,500 – 2,800', strong: true },
          { text: ' (ML estimate)' },
        ],
      },
      { text: `${urgent.description} ▪ ${requestedTime(urgent.slot)}` },
    ],
    action: 'View request',
    targetId: urgent.id,
    unread: true,
  },
  {
    id: 'counteroffer',
    section: 'today',
    kind: 'counteroffer',
    bookingType: 'scheduled',
    title: 'Customer sent a price counteroffer',
    time: '1h ago',
    lines: [
      { text: 'Ali K. offered PKR 2,200 (Initial offer: PKR 2,500)', strong: true },
      { text: 'Tap repair ▪ DHA Phase 5, Lahore' },
    ],
    action: 'Open chat',
    targetId: countered.id,
    unread: true,
  },
  {
    id: 'schedule-accepted',
    section: 'today',
    kind: 'scheduleAccepted',
    bookingType: 'scheduled',
    title: 'Customer accepted the proposed schedule',
    time: '3h ago',
    lines: [
      { text: 'Booking scheduled for Monday, 2:00–6:00 PM', strong: true },
      { text: 'Plumber ▪ Booking #AM-4902' },
    ],
    action: 'View booking',
    targetId: 'ali-khan',
    unread: false,
  },
  {
    id: 'customer-message',
    section: 'earlier',
    kind: 'message',
    bookingType: 'scheduled',
    title: 'New message from a customer',
    time: 'Yesterday, 4:30 PM',
    lines: [
      { text: 'Zainab R.: “Are you bringing the spare pipes with you?”', strong: true },
      { text: 'Plumber ▪ Booking #AM-4871' },
    ],
    action: 'Reply',
    targetId: 'zainab-bibi',
    unread: false,
  },
  {
    id: 'job-confirmed',
    section: 'earlier',
    kind: 'jobConfirmed',
    bookingType: 'scheduled',
    title: 'Customer confirmed job completion',
    time: 'Yesterday, 11:15 AM',
    lines: [
      { text: 'Job completed', strong: true },
      { text: 'Booking #AM-4812 ▪ Tap installation' },
    ],
    action: 'View job',
    targetId: 'am-4812',
    unread: false,
  },
];

import type { ImageSourcePropType } from 'react-native';

import { t } from '../i18n';
import type { ChatMessage } from './job';
import { formatSlot, type TimeSlot } from './schedule';

/** What the customer submitted. It never changes; the negotiation is kept in `RequestSession`. */
export type BookingRequest = {
  id: string;
  jobNumber: string;
  received: string;
  category: string;
  service: string;
  /** The slot the customer picked, or null for an urgent booking. */
  slot: TimeSlot | null;
  location: string;
  /** ML estimate. Only the opening price: nothing is agreed yet. */
  estimatePkr: number;
  /** Top of the estimate, when it is a range. */
  estimateMaxPkr?: number;
  description: string;
  customerName: string;
  /** Photo on the booking cards. */
  avatar: ImageSourcePropType;
  /** Photo in the chat, when it differs from `avatar`. */
  chatAvatar?: ImageSourcePropType;
  rating?: number;
  customerSince?: number;
  /** The customer's first message in the chat. */
  firstMessage: string;
};

export type RequestStatus =
  | 'new'
  | 'declined'
  | 'negotiating'
  /** No price was agreed, or (with a price agreed) the customer kept missing the time limit. */
  | 'ended'
  /** Scheduled requests only: the price is settled, the time is not. */
  | 'priceAgreed'
  | 'confirmed';

export type PriceOffer = { from: 'worker' | 'customer'; amountPkr: number };

/** How long the customer has to propose a new time after answering "Not yet". */
export const NEW_TIME_LIMIT_MS = 2 * 60 * 1000;
/** The request ends when the customer lets the time run out this often. */
export const MAX_MISSED_REPLIES = 3;
/** "Not yet" answers after which the worker is offered support. */
export const SUPPORT_AFTER_NOT_YET = 3;

/** What happens after the customer answers "Not yet" to `refused`, a time the worker sent. */
export type TimeHold = { refused: TimeSlot } &
  /** The customer has until `deadline` to propose a new time. */
  (
    | { status: 'waiting'; deadline: number }
    /** The worker has to answer the customer's new time, which is the session's `slot`. */
    | { status: 'proposed' }
    /** The customer let the time run out. */
    | { status: 'expired' }
  );

export type RequestSession = {
  status: RequestStatus;
  /** The latest offer. The other side has to answer it. */
  offer: PriceOffer | null;
  agreedPricePkr: number | null;
  /** The time the customer wants now: the submitted one, or one they suggested later. */
  slot: TimeSlot | null;
  /** Time waiting for the customer's approval. */
  proposal: TimeSlot | null;
  /** Set while a "Not yet" is being sorted out. */
  hold: TimeHold | null;
  notYetCount: number;
  /** How often the customer let the countdown run out. */
  missedReplies: number;
  messages: ChatMessage[];
};

export const requestedTime = (slot: TimeSlot | null) => (slot ? formatSlot(slot) : t('Immediate'));

/** The demo customer. */
export const aliKhan = {
  customerName: 'Ali Khan',
  avatar: require('../../assets/bookings/ali-khan.jpg'),
  chatAvatar: require('../../assets/worker/ali-khan.jpg'),
  rating: 4.9,
  customerSince: 2024,
};

/** BACKEND(sample-data): replace with the API response. */
export const sampleRequests: BookingRequest[] = [
  {
    ...aliKhan,
    id: 'am-4915',
    jobNumber: 'AM-4915',
    received: '10m ago',
    category: 'Plumber',
    service: 'Plumbing',
    // The slot on the customer's "Booking request sent" screen.
    slot: { day: 'Today', from: '4:00 PM', to: '5:00 PM' },
    location: 'DHA Phase 5, Lahore',
    estimatePkr: 2500,
    description: 'Leaking kitchen tap and pipe repair',
    firstMessage: 'Can you fix the leaking kitchen tap and under-sink pipe today?',
  },
  {
    id: 'am-4916',
    jobNumber: 'AM-4916',
    received: '25m ago',
    category: 'Plumber',
    service: 'Plumbing',
    slot: null,
    location: 'DHA Phase 5, Lahore',
    estimatePkr: 2500,
    estimateMaxPkr: 2800,
    description: 'Kitchen sink pipe burst repair',
    customerName: 'Kamran Malik',
    avatar: require('../../assets/bookings/kamran-malik.jpg'),
    firstMessage: 'The pipe under my kitchen sink has burst. Can you come now?',
  },
  {
    ...aliKhan,
    id: 'am-4899',
    jobNumber: 'AM-4899',
    received: '1h ago',
    category: 'Plumber',
    service: 'Plumbing',
    slot: { day: 'Wednesday', from: '2:00 PM', to: '4:00 PM' },
    location: 'DHA Phase 5, Lahore',
    estimatePkr: 2500,
    description: 'Tap repair',
    firstMessage: 'Can you repair a dripping tap on Wednesday?',
  },
];

const newSession = (request: BookingRequest): RequestSession => ({
  status: 'new',
  offer: null,
  agreedPricePkr: null,
  slot: request.slot,
  proposal: null,
  hold: null,
  notYetCount: 0,
  missedReplies: 0,
  messages: [],
});

/** Two requests are new; the third already has a counteroffer from the customer. */
export const sampleRequestSessions = (): Record<string, RequestSession> => {
  const [scheduled, urgent, countered] = sampleRequests;
  return {
    [scheduled.id]: newSession(scheduled),
    [urgent.id]: newSession(urgent),
    [countered.id]: {
      ...newSession(countered),
      status: 'negotiating',
      offer: { from: 'customer', amountPkr: 2200 },
      messages: [
        { id: 'c1', from: 'customer', text: t(countered.firstMessage), time: '4:02 PM' },
        { id: 'c2', from: 'worker', text: t('I can do it for PKR 2,500.'), time: '4:04 PM' },
        { id: 'c3', from: 'customer', text: t('Would PKR 2,200 work?'), time: '4:05 PM' },
      ],
    },
  };
};

/**
 * BACKEND(time-reply), demo only: how each customer answers the times the worker sends. Each "Not yet" lists
 * the times they propose next; with none left they let the countdown run out. After the
 * last one they approve.
 */
export const demoTimeReplies: Record<string, { notYet: TimeSlot[][]; approvesOwnTime?: boolean }> =
  {
    'am-4899': {
      notYet: [
        [
          // Already taken by Kamran Malik, so the worker has to ask for another.
          { day: 'Thursday', from: '3:00 PM', to: '5:00 PM' },
          { day: 'Friday', from: '10:00 AM', to: '12:00 PM' },
        ],
      ],
    },
    'am-4915': {
      // Sending the time they asked for is approved at once; another one is not.
      approvesOwnTime: true,
      notYet: [[], [], []],
    },
  };

export const findRequest = (id: string) => sampleRequests.find((request) => request.id === id);

/** Screen that shows a request in its current state. */
export function requestPath(id: string, status: RequestStatus) {
  if (status === 'confirmed') return `/job/${id}` as const;
  if (status === 'new' || status === 'declined') return `/request/${id}` as const;
  return `/negotiation/${id}` as const;
}

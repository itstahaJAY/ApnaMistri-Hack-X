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

/** Screen that shows a request in its current state. */
export function requestPath(id: string, status: RequestStatus) {
  if (status === 'confirmed') return `/job/${id}` as const;
  if (status === 'new' || status === 'declined') return `/request/${id}` as const;
  return `/negotiation/${id}` as const;
}

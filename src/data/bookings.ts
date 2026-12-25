import type { TimeSlot } from '../utils/bookingTimes';
import type { BookingType } from './bookingType';
import type { Category } from './categories';
import type { ChatMessage, Job } from './job';
import type { Search } from './search';
import type { Worker } from './workers';

/**
 * A scheduled request:
 *
 *   waiting -> negotiating -> timePending -> confirmed
 *
 * `waiting`: sent, the worker has not answered yet.
 * `negotiating`: the worker is interested, the price is open.
 * `timePending`: the price is agreed, the time is not.
 * `declined`: the worker is not interested.
 * `ended`: no price was agreed, or the customer did not propose a time.
 *
 * An urgent booking has no time to agree on: it is `confirmed` with the price.
 */
export type BookingStatus =
  'waiting' | 'negotiating' | 'timePending' | 'confirmed' | 'declined' | 'ended';

export type PriceOffer = { from: 'worker' | 'customer'; amountPkr: number };

/**
 * The customer answered "Not yet" to the worker's time (`refused`), so they have to propose another
 * one. `attempt` counts their proposals, starting at 1.
 */
export type TimeHold = { refused: TimeSlot; attempt: number } &
  /** The customer has until `deadline`. */
  (
    | { status: 'waiting'; deadline: number }
    /** The worker has to answer the customer's new time, which is the booking's `slot`. */
    | { status: 'proposed' }
    /** The customer let the time run out. The worker asks again. */
    | { status: 'expired' }
  );

/** What the app sends to the worker. */
export type NewBooking = {
  type: BookingType;
  worker: Worker;
  category: Category;
  location: string;
  /** The time the customer wants: exactly the one they picked, or one they proposed later. */
  slot: TimeSlot;
  description: string;
  /** The search it came from, so the customer can go back and choose another worker. */
  search: Search;
};

export type Booking = NewBooking & {
  messages: ChatMessage[];
  /** Null until a price is agreed. */
  agreedPricePkr: number | null;
  id: string;
  status: BookingStatus;
  /** The latest price. The other side has to answer it. */
  offer: PriceOffer | null;
  /** The worker's time. It waits for the customer's answer and is not confirmed yet. */
  proposal: TimeSlot | null;
  /** Set while a "Not yet" is being sorted out. */
  hold: TimeHold | null;
  notYetCount: number;
  /** How often the customer let the countdown run out. */
  missedReplies: number;
  /** The job itself. It begins once the booking is `confirmed`. */
  job: Job;
};

/** How long the customer has to propose a new time after "Not yet". */
export const NEW_TIME_LIMIT_MS = 2 * 60 * 1000;
/** This many missed countdowns end the request. */
export const MAX_MISSED_REPLIES = 3;
/** Support is offered from this many "Not yet" answers on, or after a missed countdown. */
export const SUPPORT_AFTER_NOT_YET = 3;

/** The request is over without a booking. */
export const isClosed = ({ status }: Booking) => status === 'declined' || status === 'ended';

/** The conversation with the worker has started. */
export const hasChat = ({ status }: Booking) => status !== 'waiting' && status !== 'declined';

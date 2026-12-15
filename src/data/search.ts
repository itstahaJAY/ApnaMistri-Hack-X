import type { TimeSlot } from '../utils/bookingTimes';
import type { BookingType } from './bookingType';
import type { Category } from './categories';
import type { Worker } from './workers';

/** What the customer fills in and picks between "Book" and the finished booking. */
export type Search = {
  type: BookingType;
  category: Category | null;
  location: string;
  urgentWindow: TimeSlot;
  /** Day of `scheduledWindow`, for the date picker. */
  date: Date;
  scheduledWindow: TimeSlot;
  description: string;
  /** Workers who made an offer for an urgent job and were not rejected. */
  offers: Worker[];
  worker: Worker | null;
  /** The free slot picked on the worker's profile. */
  slot: TimeSlot | null;
  /** Workers this exact search did not work out with. They stay in the results, switched off. */
  closed: { workerId: string; reason: 'declined' | 'ended' }[];
  /** Request that the next one takes the place of. */
  replaces: string | null;
};

export const searchWindow = (search: Search) =>
  search.type === 'urgent' ? search.urgentWindow : search.scheduledWindow;

import type { ImageSourcePropType } from 'react-native';

import type { BookingRequest } from './requests';
import { dayFromDate, daysUntil, fullDate, toMinutes, type TimeSlot } from './schedule';

export type BookingPeriod = 'present' | 'upcoming' | 'past';

export type Booking = {
  id: string;
  customerName: string;
  avatar: ImageSourcePropType;
  /** Photo used in the job chat, when it differs from `avatar`. */
  chatAvatar?: ImageSourcePropType;
  /** The rating line only shows when both values are known. */
  rating?: number;
  customerSince?: number;
  service: string;
  job: string;
  date: string;
  time: string;
  /** BACKEND(job-address): only the area; the worker needs the full address. */
  location: string;
  agreedPricePkr: number;
  autoBlocked: boolean;
  /** Urgent booking: it has no time slot. */
  urgent?: boolean;
};

/** The slot a booking blocks in the schedule, or null for an urgent one. */
export function bookingSlot({ date, time, urgent }: Booking): TimeSlot | null {
  if (urgent) return null;
  const [from, to] = time.split(' – ');
  // "Today, Dec 13" and "Monday, Dec 15" are "Today" and "Monday"; another week keeps its date.
  const day = date.split(',')[0];
  return { day: fullDate(day) === date ? day : dayFromDate(date), from, to };
}

/** Soonest first, so the first upcoming booking is the "Next Job". */
export function bySchedule(a: Booking, b: Booking) {
  const order = (booking: Booking) => {
    const slot = bookingSlot(booking);
    // Urgent jobs come first.
    if (!slot) return -1_000_000;
    return daysUntil(booking.date) * 1440 + toMinutes(slot.from);
  };
  return order(a) - order(b);
}

/** The booking a request becomes once its price, and its time if it has one, are agreed. */
export const bookingFromRequest = (
  request: BookingRequest,
  slot: TimeSlot | null,
  agreedPricePkr: number,
): Booking => ({
  id: request.id,
  customerName: request.customerName,
  avatar: request.avatar,
  chatAvatar: request.chatAvatar,
  rating: request.rating,
  customerSince: request.customerSince,
  service: request.service,
  job: request.description,
  date: fullDate(slot?.day ?? 'Today'),
  time: slot ? `${slot.from} – ${slot.to}` : 'Immediate',
  location: request.location,
  agreedPricePkr,
  autoBlocked: slot !== null,
  urgent: slot === null,
});

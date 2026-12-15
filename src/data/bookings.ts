import type { ImageSourcePropType } from 'react-native';

import {} from '../i18n';
import { bookingTypeOf } from './bookingType';
import { findRequest, type BookingRequest } from './requests';
import { BOOKING_WEEK, fullDate, toMinutes, type TimeSlot } from './schedule';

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

/** BACKEND(sample-data): replace with the API response. */
export const sampleBookings: Booking[] = [
  {
    id: 'ali-khan',
    customerName: 'Ali Khan',
    avatar: require('../../assets/bookings/ali-khan.jpg'),
    chatAvatar: require('../../assets/worker/ali-khan-chat.jpg'),
    rating: 4.9,
    customerSince: 2024,
    service: 'Plumbing',
    job: 'Leaking kitchen tap and pipe repair',
    date: 'Monday, Dec 15',
    time: '2:00 PM – 6:00 PM',
    location: 'DHA Phase 5, Lahore',
    agreedPricePkr: 2500,
    autoBlocked: true,
  },
  {
    id: 'zainab-bibi',
    customerName: 'Zainab Bibi',
    avatar: require('../../assets/bookings/zainab-bibi.jpg'),
    service: 'Plumbing',
    job: 'Water pump replacement',
    date: 'Tuesday, Dec 16',
    time: '10:00 AM – 1:00 PM',
    location: 'DHA Phase 6, Lahore',
    agreedPricePkr: 3200,
    autoBlocked: true,
  },
  {
    id: 'kamran-malik',
    customerName: 'Kamran Malik',
    avatar: require('../../assets/bookings/kamran-malik.jpg'),
    service: 'Plumbing',
    job: 'Bathroom fittings',
    date: 'Thursday, Dec 18',
    time: '3:00 PM – 5:00 PM',
    location: 'Model Town, Lahore',
    agreedPricePkr: 1800,
    autoBlocked: true,
  },
  {
    id: 'am-4812',
    customerName: 'Ali Khan',
    avatar: require('../../assets/bookings/ali-khan.jpg'),
    chatAvatar: require('../../assets/worker/ali-khan-chat.jpg'),
    rating: 4.9,
    customerSince: 2024,
    service: 'Plumbing',
    job: 'Tap installation',
    date: 'Monday, Dec 8',
    time: '2:00 PM – 6:00 PM',
    location: 'DHA Phase 5, Lahore',
    agreedPricePkr: 2500,
    autoBlocked: false,
  },
];

/** The slot a booking blocks in the schedule, or null for an urgent one. */
export function bookingSlot({ date, time, urgent }: Booking): TimeSlot | null {
  if (urgent) return null;
  const [from, to] = time.split(' – ');
  return { day: date.split(',')[0], from, to };
}

/** Soonest first, so the first upcoming booking is the "Next Job". */
export function bySchedule(a: Booking, b: Booking) {
  const order = (booking: Booking) => {
    const slot = bookingSlot(booking);
    if (!slot) return -1;
    return BOOKING_WEEK.findIndex(({ name }) => name === slot.day) * 1440 + toMinutes(slot.from);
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

/** Type of a request or booking. It stays the same when a request becomes a booking. */
export function findBookingType(id: string) {
  const request = findRequest(id);
  if (request) return bookingTypeOf(request.slot !== null);
  return bookingTypeOf(!sampleBookings.find((booking) => booking.id === id)?.urgent);
}

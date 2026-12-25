/** How a job is booked: at a chosen time, or for right away. */
export type BookingType = 'scheduled' | 'urgent';

/** The names shown in the app. Change them here only. */
export const BOOKING_TYPES: Record<BookingType, { label: string; name: string }> = {
  scheduled: { label: 'Scheduled', name: 'Scheduled Booking' },
  urgent: { label: 'Urgent', name: 'Urgent Booking' },
};

/** A request or booking without a time slot is urgent. */
export const bookingTypeOf = (hasSlot: boolean): BookingType => (hasSlot ? 'scheduled' : 'urgent');

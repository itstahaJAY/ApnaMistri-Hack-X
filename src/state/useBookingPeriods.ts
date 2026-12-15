import { useMemo } from 'react';

import { bySchedule, type Booking, type BookingPeriod } from '../data/bookings';
import { useWorker } from './WorkerProvider';

/** A job moves to Present while it is being done, and to Past once it is completed. */
export function useBookingPeriods() {
  const { bookings, sessionFor } = useWorker();
  return useMemo(() => {
    const periods: Record<BookingPeriod, Booking[]> = { present: [], upcoming: [], past: [] };
    for (const booking of [...bookings].sort(bySchedule)) {
      const { stage } = sessionFor(booking.id);
      if (stage === 'completed') periods.past.push(booking);
      else if (stage === 'inProgress' || stage === 'completionRequested')
        periods.present.push(booking);
      else periods.upcoming.push(booking);
    }
    return periods;
  }, [bookings, sessionFor]);
}

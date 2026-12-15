import type { IconName } from '../components/MdIcon';
import type { Booking } from './bookings';
import { firstName } from './workers';

/**
 * `turn`: the customer has to do something. `wait`: the worker does. `done`: agreed or finished.
 * `closed`: it ended without a booking.
 */
export type StatusTone = 'turn' | 'wait' | 'done' | 'closed';
export type BookingState = { tone: StatusTone; icon: IconName; text: string };

const wait = (text: string): BookingState => ({ tone: 'wait', icon: 'clock-outline', text });

function jobState({ job, worker }: Booking): BookingState {
  switch (job.stage) {
    case 'departed':
      return wait(`${firstName(worker)} is on the way`);
    case 'arrived':
      return job.startRequested
        ? { tone: 'turn', icon: 'tools', text: 'Confirm the start' }
        : wait(`${firstName(worker)} has arrived`);
    case 'inProgress':
      return wait('Job in progress');
    case 'completionRequested':
      return { tone: 'turn', icon: 'check-circle-outline', text: 'Confirm completion' };
    case 'completed':
      return { tone: 'done', icon: 'check-decagram', text: 'Completed' };
    default:
      return { tone: 'done', icon: 'check-decagram', text: 'Confirmed' };
  }
}

/** Where a booking stands, in a few words. */
export function bookingState(booking: Booking): BookingState {
  const { status, offer, proposal, hold } = booking;
  const waitForWorker = wait(`Waiting for ${firstName(booking.worker)}`);

  switch (status) {
    case 'waiting':
      return wait('Waiting for worker response');
    case 'negotiating':
      return offer?.from === 'worker'
        ? { tone: 'turn', icon: 'cash-multiple', text: 'Answer the offer' }
        : waitForWorker;
    case 'timePending':
      if (proposal) return { tone: 'turn', icon: 'calendar-clock', text: 'Approve the time' };
      if (hold?.status === 'waiting') {
        return { tone: 'turn', icon: 'calendar-clock', text: 'Propose a time now' };
      }
      return waitForWorker;
    case 'confirmed':
      return jobState(booking);
    case 'declined':
      return { tone: 'closed', icon: 'close-circle', text: 'Worker declined' };
    case 'ended':
      return { tone: 'closed', icon: 'close-circle', text: 'Request ended' };
  }
}

/** Label of a button that opens a booking (see `openResponse`) or, without one, a support chat. */
export function openLabel(booking: Booking | undefined) {
  if (booking?.status === 'declined') return 'Choose another';
  return booking?.job.stage === 'completed' ? 'View job' : 'Open chat';
}

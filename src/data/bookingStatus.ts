import { t } from '../i18n';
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
      return wait(t('{name} is on the way', { name: firstName(worker) }));
    case 'arrived':
      return job.startRequested
        ? { tone: 'turn', icon: 'tools', text: t('Confirm the start') }
        : wait(t('{name} has arrived', { name: firstName(worker) }));
    case 'inProgress':
      return wait(t('Job in progress'));
    case 'completionRequested':
      return { tone: 'turn', icon: 'check-circle-outline', text: t('Confirm completion') };
    case 'completed':
      return { tone: 'done', icon: 'check-decagram', text: t('Completed') };
    default:
      return { tone: 'done', icon: 'check-decagram', text: t('Confirmed') };
  }
}

/** Where a booking stands, in a few words. */
export function bookingState(booking: Booking): BookingState {
  const { status, offer, proposal, hold } = booking;
  const waitForWorker = wait(t('Waiting for {name}', { name: firstName(booking.worker) }));

  switch (status) {
    case 'waiting':
      return wait(t('Waiting for worker response'));
    case 'negotiating':
      return offer?.from === 'worker'
        ? { tone: 'turn', icon: 'cash-multiple', text: t('Answer the offer') }
        : waitForWorker;
    case 'timePending':
      if (proposal) return { tone: 'turn', icon: 'calendar-clock', text: t('Approve the time') };
      if (hold?.status === 'waiting') {
        return { tone: 'turn', icon: 'calendar-clock', text: t('Propose a time now') };
      }
      return waitForWorker;
    case 'confirmed':
      return jobState(booking);
    case 'declined':
      return { tone: 'closed', icon: 'close-circle', text: t('Worker declined') };
    case 'ended':
      return { tone: 'closed', icon: 'close-circle', text: t('Request ended') };
  }
}

/** Label of a button that opens a booking (see `openResponse`) or, without one, a support chat. */
export function openLabel(booking: Booking | undefined) {
  if (booking?.status === 'declined') return t('Choose another');
  return booking?.job.stage === 'completed' ? t('View job') : t('Open chat');
}

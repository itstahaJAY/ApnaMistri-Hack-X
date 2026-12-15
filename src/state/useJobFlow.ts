import { useMemo } from 'react';

import type { Booking } from '../data/bookings';
import { DEMO_TRIP_MS, jobSeconds, type ChatMessage, type Job } from '../data/job';
import { firstName } from '../data/workers';
import { formatClock, formatDuration } from '../utils/format';
import { useTimers, type Records } from './hooks';
import { createMessage } from './messages';
import type { Notify } from './useBookingFlow';

/**
 * BACKEND(job-events), demo only: the worker does each step by itself after this long. Replace the
 * `later` calls below with the real worker events.
 */
const DEMO_DEPART_MS = 8000;
const DEMO_START_REQUEST_MS = 3000;
const DEMO_ASK_AGAIN_MS = 8000;
const DEMO_WORK_MS = 20_000;

const timestamp = () => Date.now();

/**
 * A confirmed job. The worker departs, arrives and marks the work done. The timer only starts when
 * the customer confirms the start, and the job is only completed when the customer confirms that.
 */
export function useJobFlow({ read, patch }: Records<Booking>, notify: Notify) {
  const later = useTimers();

  return useMemo(() => {
    const update = (id: string, changes: Partial<Job>, ...messages: ChatMessage[]) => {
      const booking = read(id);
      if (!booking) return;
      patch(id, {
        job: { ...booking.job, ...changes },
        messages: [...booking.messages, ...messages],
      });
    };

    const workerDeparts = (id: string) => {
      const booking = read(id);
      if (booking?.job.stage !== 'confirmed') return;
      update(
        id,
        { stage: 'departed', departedAt: timestamp() },
        { ...createMessage('worker', 'On my way.'), note: 'Departed for your location.' },
      );
      notify(booking, {
        icon: 'map-marker',
        title: `${firstName(booking.worker)} is on the way`,
        text: 'You can follow them on the map.',
      });
      later(() => workerArrives(id), DEMO_TRIP_MS);
    };

    const workerArrives = (id: string) => {
      const booking = read(id);
      if (booking?.job.stage !== 'departed') return;
      update(id, { stage: 'arrived' }, createMessage('worker', 'I’m here.'));
      notify(booking, {
        icon: 'map-marker-check',
        title: `${firstName(booking.worker)} has arrived`,
        text: 'They will ask you to start the job.',
      });
      later(() => workerAsksToStart(id), DEMO_START_REQUEST_MS);
    };

    const workerAsksToStart = (id: string) => {
      const booking = read(id);
      if (booking?.job.stage !== 'arrived' || booking.job.startRequested) return;
      update(id, { startRequested: true });
      notify(booking, {
        icon: 'tools',
        title: `${firstName(booking.worker)} wants to start the job`,
        text: 'Confirm the start when you are ready.',
      });
    };

    const workerFinishes = (id: string) => {
      const booking = read(id);
      if (booking?.job.stage !== 'inProgress') return;
      update(
        id,
        { stage: 'completionRequested', finishedAt: timestamp() },
        createMessage('worker', 'The work is done. Please have a look.'),
      );
      notify(booking, {
        icon: 'check-circle-outline',
        title: `${firstName(booking.worker)} marked the work done`,
        text: 'Check the work and confirm that it is completed.',
      });
    };

    return {
      /** Call this once a booking is confirmed. */
      beginJob: (id: string) => later(() => workerDeparts(id), DEMO_DEPART_MS),
      /** The worker may start, and the timer runs. */
      confirmStart: (id: string) => {
        if (!read(id)?.job.startRequested) return;
        const now = timestamp();
        update(
          id,
          { stage: 'inProgress', startRequested: false, startedAt: now },
          createMessage('system', `Job started ▪ ${formatClock(now)}`),
        );
        later(() => workerFinishes(id), DEMO_WORK_MS);
      },
      /** "Not yet": the worker waits and can ask again. No new time is agreed here. */
      refuseStart: (id: string) => {
        if (!read(id)?.job.startRequested) return;
        update(
          id,
          { startRequested: false },
          createMessage('customer', 'Not yet, please wait a little.'),
        );
        later(() => workerAsksToStart(id), DEMO_ASK_AGAIN_MS);
      },
      /** Completes the job and closes its chat. */
      confirmCompletion: (id: string) => {
        const booking = read(id);
        if (booking?.job.stage !== 'completionRequested') return;
        update(
          id,
          { stage: 'completed' },
          createMessage('system', `Job completed ▪ ${formatDuration(jobSeconds(booking.job))}`),
        );
      },
      /** BACKEND(ratings): save this and update the worker's rating. */
      rateWorker: (id: string, rating: number) => {
        const booking = read(id);
        if (booking?.job.stage !== 'completed' || booking.job.rating !== null) return;
        update(id, { rating });
      },
    };
  }, [later, notify, patch, read]);
}

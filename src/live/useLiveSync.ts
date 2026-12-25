import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { t } from '../i18n';
import {
  loadState,
  sendStep,
  type LiveBooking,
  type LiveEvent,
  type LiveStep,
  type Role,
  type Snapshot,
} from './server';

/** How often the app asks the server for news. */
const POLL_MS = 1000;
/** The same while the server cannot be reached. */
const RETRY_MS = 2500;

const isOver = ({ status, job }: LiveBooking) =>
  status === 'declined' || status === 'ended' || job.stage === 'completed';

/** The times of a booking on the clock of this phone. */
function onThisClock(booking: LiveBooking, shift: number): LiveBooking {
  const move = <T extends number | null>(time: T) => (time === null ? null : time + shift) as T;
  const { hold, job } = booking;
  return {
    ...booking,
    createdAt: move(booking.createdAt),
    hold: hold?.status === 'waiting' ? { ...hold, deadline: move(hold.deadline) } : hold,
    messages: booking.messages.map((message) => ({ ...message, sentAt: move(message.sentAt) })),
    job: {
      ...job,
      departedAt: move(job.departedAt),
      startedAt: move(job.startedAt),
      finishedAt: move(job.finishedAt),
      completedAt: move(job.completedAt),
    },
  };
}

function reportOffline(error: unknown) {
  console.warn('Server:', error);
  Alert.alert(
    t('Not connected'),
    t('The server could not be reached. Check the Wi-Fi and try again.'),
  );
}

/**
 * Keeps the bookings of this side equal to the ones on the server, and calls `onEvent` for each
 * thing the other side did. `onEvent` must not change between renders.
 */
export function useLiveSync(role: Role, onEvent: (event: LiveEvent, booking: LiveBooking) => void) {
  const [bookings, setBookings] = useState<LiveBooking[]>([]);
  const latest = useRef(bookings);
  const seen = useRef<{ epoch: string; version: number; seq: number } | null>(null);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const apply = useCallback(
    ({ epoch, version, events, now, bookings: received }: Snapshot) => {
      const before = seen.current?.epoch === epoch ? seen.current : null;
      // An answer can arrive after a newer one.
      if (before && version <= before.version) return;
      seen.current = { epoch, version, seq: events.at(-1)?.seq ?? 0 };

      const shift = Date.now() - now;
      latest.current = received.map((booking) => onThisClock(booking, shift));
      setBookings(latest.current);

      const last = new Map(events.map(({ bookingId, seq }) => [bookingId, seq]));
      for (const event of events) {
        const booking = latest.current.find(({ id }) => id === event.bookingId);
        if (!booking || event.by === role) continue;
        // When the app just opened, only what still waits for an answer is news.
        const isNews = before
          ? event.seq > before.seq
          : !isOver(booking) && last.get(booking.id) === event.seq;
        if (isNews) onEvent(event, booking);
      }
    },
    [onEvent, role],
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const poll = async () => {
      let wait = POLL_MS;
      try {
        const snapshot = await loadState(role, seen.current);
        if (snapshot && !stopped) apply(snapshot);
      } catch {
        wait = RETRY_MS;
      }
      if (!stopped) timer = setTimeout(poll, wait);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [apply, role]);

  /** Saves changes one after the other. Resolves to false when the server cannot be reached. */
  const save = useCallback(
    (work: () => Promise<Snapshot>) => {
      const saved = queue.current.then(work).then(
        (snapshot) => {
          apply(snapshot);
          return true;
        },
        (error: unknown) => {
          reportOffline(error);
          return false;
        },
      );
      queue.current = saved;
      return saved;
    },
    [apply],
  );
  const step = useCallback(
    (id: string, change: LiveStep) => {
      void save(() => sendStep(role, id, change));
    },
    [role, save],
  );
  /** The latest version of a booking, or undefined when the server does not have it. */
  const read = useCallback((id: string) => latest.current.find((item) => item.id === id), []);

  return { bookings, read, save, step };
}

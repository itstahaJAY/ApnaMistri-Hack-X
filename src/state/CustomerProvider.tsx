import { createContext, use, useCallback, useState, type ReactNode } from 'react';

import { t } from '../i18n';
import { isForLiveWorker, useLiveBookings } from '../live/useLiveBookings';
import type { Booking, NewBooking } from '../data/bookings';
import type { AppNotification } from '../data/notifications';
import type { CustomerProfile } from '../data/profile';
import { describeQuery, type SupportQuery } from '../data/support';
import { useAuth } from './AuthProvider';
import { useRecords } from './hooks';
import { nextId } from './messages';
import { useBookingFlow, type NewNotification, type Notify } from './useBookingFlow';
import { useJobFlow } from './useJobFlow';
import { useSupportFlow, type NotifySupport } from './useSupportFlow';

type CustomerState = Omit<ReturnType<typeof useBookingFlow>, 'addBooking'> &
  Omit<ReturnType<typeof useJobFlow>, 'beginJob'> &
  ReturnType<typeof useSupportFlow> & {
    /** Saves a booking and returns its ID, or null when the server could not be reached. */
    addBooking: (booking: NewBooking) => Promise<string | null>;
    profile: CustomerProfile;
    saveProfile: (profile: CustomerProfile) => void;
    /** Newest first. */
    bookings: Booking[];
    /** Newest first. */
    supportQueries: SupportQuery[];
    /** What the workers and Admin Support did, newest first. A removed booking takes its notifications with it. */
    notifications: AppNotification[];
    unreadCount: number;
    /** Marks everything about one booking or support query as read. */
    markTargetRead: (targetId: string) => void;
    markAllRead: () => void;
    /** The notification shown as a banner, until it is read or the banner is gone. */
    alert: AppNotification | null;
    dismissAlert: () => void;
  };

/** The ID of a booking holds the moment it was made, see `nextId`. */
const madeAt = ({ id }: Booking) => Number(id.split('-')[1]);
const newestFirst = (a: Booking, b: Booking) => madeAt(b) - madeAt(a);

const CustomerContext = createContext<CustomerState | null>(null);

/**
 * The customer's profile, bookings, support queries and notifications. The profile and the live
 * bookings are on the server. BACKEND(storage): the rest lives in memory; load it from the server.
 */
export function CustomerProvider({ children }: { children: ReactNode }) {
  const [received, setReceived] = useState<AppNotification[]>([]);
  const { profile, saveProfile } = useAuth();
  const [alertId, setAlertId] = useState<string | null>(null);

  const add = useCallback(
    (item: NewNotification & Pick<AppNotification, 'targetId' | 'bookingType' | 'about'>) => {
      const added = { ...item, id: nextId('notification'), sentAt: Date.now(), unread: true };
      setReceived((items) => [added, ...items]);
      // BACKEND(push-alerts): the banner only works while the app is open.
      setAlertId(added.id);
    },
    [],
  );
  const notify: Notify = useCallback(
    ({ id, type, worker, category }, item) =>
      add({ ...item, targetId: id, bookingType: type, about: `${worker.name} · ${t(category)}` }),
    [add],
  );
  const notifySupport: NotifySupport = useCallback(
    (query, item) =>
      add({ ...item, targetId: query.id, bookingType: null, about: describeQuery(query) }),
    [add],
  );
  const dismissAlert = useCallback(() => setAlertId(null), []);
  const markTargetRead = useCallback(
    (targetId: string) =>
      setReceived((items) =>
        items.map((item) => (item.targetId === targetId ? { ...item, unread: false } : item)),
      ),
    [],
  );
  const markAllRead = useCallback(
    () => setReceived((items) => items.map((item) => ({ ...item, unread: false }))),
    [],
  );

  const store = useRecords<Booking>();
  const { beginJob, ...job } = useJobFlow(store, notify);
  const flow = useBookingFlow(store, notify, beginJob);

  // Bookings with the worker who uses the Worker app live on the server. The others are played by
  // the demo timers in `useBookingFlow` and `useJobFlow`.
  const live = useLiveBookings(notify);
  const either =
    <Rest extends unknown[]>(
      real: (id: string, ...rest: Rest) => void,
      demo: (id: string, ...rest: Rest) => void,
    ) =>
    (id: string, ...rest: Rest) =>
      (live.isLive(id) ? real : demo)(id, ...rest);
  const removeBooking = either(live.actions.removeBooking, flow.removeBooking);
  const addBooking = async (booking: NewBooking) => {
    if (!isForLiveWorker(booking)) {
      const { replaces } = booking.search;
      if (replaces) removeBooking(replaces);
      return flow.addBooking(booking);
    }
    const id = await live.actions.addBooking(booking);
    if (id && booking.search.replaces) removeBooking(booking.search.replaces);
    return id;
  };
  const bookings = [...live.bookings, ...store.records].sort(newestFirst);

  const supportStore = useRecords<SupportQuery>();
  const support = useSupportFlow(supportStore, notifySupport);

  const targets = new Set([...bookings, ...supportStore.records].map(({ id }) => id));
  const notifications = received.filter(({ targetId }) => targets.has(targetId));
  const unread = notifications.filter((item) => item.unread);

  return (
    <CustomerContext
      value={{
        bookings,
        addBooking,
        removeBooking,
        acceptOffer: either(live.actions.acceptOffer, flow.acceptOffer),
        sendOffer: either(live.actions.sendOffer, flow.sendOffer),
        endNegotiation: either(live.actions.endNegotiation, flow.endNegotiation),
        acceptTime: either(live.actions.acceptTime, flow.acceptTime),
        refuseTime: either(live.actions.refuseTime, flow.refuseTime),
        proposeTime: either(live.actions.proposeTime, flow.proposeTime),
        sendMessage: either(live.actions.sendMessage, flow.sendMessage),
        confirmStart: either(live.actions.confirmStart, job.confirmStart),
        refuseStart: either(live.actions.refuseStart, job.refuseStart),
        confirmCompletion: either(live.actions.confirmCompletion, job.confirmCompletion),
        rateWorker: either(live.actions.rateWorker, job.rateWorker),
        profile,
        saveProfile,
        supportQueries: supportStore.records,
        ...support,
        notifications,
        unreadCount: unread.length,
        markTargetRead,
        markAllRead,
        alert: unread.find(({ id }) => id === alertId) ?? null,
        dismissAlert,
      }}
    >
      {children}
    </CustomerContext>
  );
}

export function useCustomer() {
  const state = use(CustomerContext);
  if (!state) throw new Error('useCustomer needs a CustomerProvider');
  return state;
}

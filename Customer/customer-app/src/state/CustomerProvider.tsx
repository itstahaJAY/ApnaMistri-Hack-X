import { createContext, use, useCallback, useState, type ReactNode } from 'react';

import { useLiveBookings, type AddNotification } from '../live/useLiveBookings';
import type { Booking, NewBooking } from '../data/bookings';
import type { AppNotification } from '../data/notifications';
import type { CustomerProfile } from '../data/profile';
import type { SupportQuery } from '../data/support';
import { useAuth } from './AuthProvider';
import { nextId } from './messages';

type Live = ReturnType<typeof useLiveBookings>;
type CustomerState = Live['actions'] &
  Omit<Live['support'], 'queries'> & {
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

/** The customer's profile, bookings, support queries and notifications, all from the server. */
export function CustomerProvider({ children }: { children: ReactNode }) {
  const [received, setReceived] = useState<AppNotification[]>([]);
  const { profile, saveProfile } = useAuth();
  const [alertId, setAlertId] = useState<string | null>(null);

  const add: AddNotification = useCallback((item, isNews) => {
    const added = { ...item, id: nextId('notification'), unread: isNews };
    setReceived((items) => [added, ...items]);
    // BACKEND(push-alerts): the banner only works while the app is open.
    if (isNews) setAlertId(added.id);
  }, []);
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

  const live = useLiveBookings(add);
  const { queries, ...support } = live.support;
  const addBooking = async (booking: NewBooking) => {
    const id = await live.actions.addBooking(booking);
    // The new request takes the place of the one that did not work out.
    if (id && booking.search.replaces) live.actions.removeBooking(booking.search.replaces);
    return id;
  };
  const bookings = [...live.bookings].sort(newestFirst);

  const targets = new Set([...bookings, ...queries].map(({ id }) => id));
  const notifications = received.filter(({ targetId }) => targets.has(targetId));
  const unread = notifications.filter((item) => item.unread);

  return (
    <CustomerContext
      value={{
        ...live.actions,
        addBooking,
        bookings,
        profile,
        saveProfile,
        supportQueries: queries,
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

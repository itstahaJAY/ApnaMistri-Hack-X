import { createContext, use, useCallback, useState, type ReactNode } from 'react';

import { t } from '../i18n';
import type { Booking } from '../data/bookings';
import type { AppNotification } from '../data/notifications';
import { sampleProfile, type CustomerProfile } from '../data/profile';
import { describeQuery, type SupportQuery } from '../data/support';
import { useRecords } from './hooks';
import { nextId } from './messages';
import { useBookingFlow, type NewNotification, type Notify } from './useBookingFlow';
import { useJobFlow } from './useJobFlow';
import { useSupportFlow, type NotifySupport } from './useSupportFlow';

type CustomerState = ReturnType<typeof useBookingFlow> &
  Omit<ReturnType<typeof useJobFlow>, 'beginJob'> &
  ReturnType<typeof useSupportFlow> & {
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

const CustomerContext = createContext<CustomerState | null>(null);

/**
 * The customer's profile, bookings, support queries and notifications. BACKEND(storage): they live
 * in memory; load them from the server.
 */
export function CustomerProvider({ children }: { children: ReactNode }) {
  const [received, setReceived] = useState<AppNotification[]>([]);
  const [profile, saveProfile] = useState(sampleProfile);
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

  const supportStore = useRecords<SupportQuery>();
  const support = useSupportFlow(supportStore, notifySupport);

  const targets = new Set([...store.records, ...supportStore.records].map(({ id }) => id));
  const notifications = received.filter(({ targetId }) => targets.has(targetId));
  const unread = notifications.filter((item) => item.unread);

  return (
    <CustomerContext
      value={{
        bookings: store.records,
        ...flow,
        ...job,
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

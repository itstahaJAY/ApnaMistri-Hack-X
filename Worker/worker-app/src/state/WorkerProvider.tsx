import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { t } from '../i18n';
import { useLiveRequests, type AddNotification } from '../live/useLiveRequests';
import { bookingFromRequest, bookingSlot, type Booking } from '../data/bookings';
import { calculateEarnings, type Earnings } from '../data/earnings';
import { NEW_JOB, type JobSession } from '../data/job';
import type { AppNotification } from '../data/notifications';
import type { WorkerProfile } from '../data/profile';
import type { BookingRequest, RequestSession } from '../data/requests';
import { formatSlot, slotsOverlap, type Availability, type TimeSlot } from '../data/schedule';
import type { SupportQuery } from '../data/support';
import { formatClock, formatWeekday } from '../utils/format';
import { useAuth } from './AuthProvider';
import { useToday } from './hooks';
import { nextId } from './messages';

type Live = ReturnType<typeof useLiveRequests>;

type WorkerState = Live['actions'] &
  Omit<Live['support'], 'queries'> & {
    notifications: AppNotification[];
    unreadCount: number;
    markRead: (id: string) => void;
    /** Marks everything about one request, booking or support query as read. */
    markTargetRead: (targetId: string) => void;
    markAllRead: () => void;
    /** The notification shown as a banner, until it is read or dismissed. */
    alert: AppNotification | null;
    dismissAlert: () => void;

    /** Every request, the newest first. `requestSessions` has one for each. */
    requests: BookingRequest[];
    requestSessions: Record<string, RequestSession>;
    /** Requests the worker has not answered. */
    newRequestCount: number;

    profile: WorkerProfile;
    saveProfile: (profile: WorkerProfile) => void;
    /** Customers with an urgent job see the worker. */
    setOnline: (online: boolean) => void;
    availability: Availability;
    saveAvailability: (availability: Availability) => void;
    /** Why the worker is not free at `slot`, or null. `requestId` is the request being planned. */
    findConflict: (slot: TimeSlot, requestId: string) => string | null;

    /** Every confirmed booking, including requests confirmed in the app. */
    bookings: Booking[];
    sessionFor: (bookingId: string) => JobSession;

    earnings: Earnings;
    setMonthlyGoal: (goalPkr: number) => void;

    /** Every support query the worker has raised, the latest first. */
    supportQueries: SupportQuery[];
  };

const WorkerContext = createContext<WorkerState | null>(null);

/** Everything about the worker who is logged in. All of it comes from the server. */
export function WorkerProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [alertId, setAlertId] = useState<string | null>(null);
  const { profile, saveProfile, changeSettings, refreshProfile } = useAuth();
  const { availability, monthlyGoalPkr } = profile;
  const today = useToday();

  const add: AddNotification = useCallback((item, sentAt, isNews) => {
    const isToday = new Date(sentAt).toDateString() === new Date().toDateString();
    const added: AppNotification = {
      ...item,
      id: nextId('notification'),
      section: isToday ? 'today' : 'earlier',
      time: isNews
        ? 'Just now'
        : `${isToday ? '' : `${t(formatWeekday(sentAt))}, `}${formatClock(sentAt)}`,
      unread: isNews,
    };
    setNotifications((items) => [added, ...items]);
    // BACKEND(push-alerts): the banner only works while the app is open.
    if (isNews) setAlertId(added.id);
  }, []);
  const dismissAlert = useCallback(() => setAlertId(null), []);
  const markTargetRead = useCallback(
    (targetId: string) =>
      setNotifications((items) =>
        items.some((item) => item.unread && item.targetId === targetId)
          ? items.map((item) => (item.targetId === targetId ? { ...item, unread: false } : item))
          : items,
      ),
    [],
  );

  const {
    requests,
    sessions: requestSessions,
    jobs,
    payments,
    actions,
    support,
  } = useLiveRequests(add);
  const earnings = useMemo(
    () => calculateEarnings(payments, monthlyGoalPkr, today),
    [monthlyGoalPkr, payments, today],
  );
  // The server counts the jobs and works out the rating.
  const completed = payments.length;
  useEffect(() => {
    if (completed > 0) refreshProfile();
  }, [completed, refreshProfile]);

  const schedule = useMemo(() => {
    const sessionFor = (id: string) => jobs[id] ?? NEW_JOB;
    const bookings = requests.flatMap((request) => {
      const { status, slot, agreedPricePkr } = requestSessions[request.id];
      return status === 'confirmed' && agreedPricePkr !== null
        ? [bookingFromRequest(request, slot, agreedPricePkr)]
        : [];
    });

    const findConflict = (slot: TimeSlot, requestId: string) => {
      for (const booking of bookings) {
        const taken = bookingSlot(booking);
        if (!taken || sessionFor(booking.id).stage === 'completed') continue;
        if (slotsOverlap(taken, slot)) {
          return t('You are booked then: {customerName}, {slot}.', {
            customerName: booking.customerName,
            slot: formatSlot(taken),
          });
        }
      }
      // A time waiting for one customer's answer is not offered to another.
      for (const { id, customerName } of requests) {
        const { proposal } = requestSessions[id];
        if (id !== requestId && proposal && slotsOverlap(proposal, slot)) {
          return t('You already proposed that time to {customerName}: {slot}.', {
            customerName,
            slot: formatSlot(proposal),
          });
        }
      }
      return null;
    };

    return { bookings, sessionFor, findConflict };
  }, [jobs, requests, requestSessions]);

  const value = useMemo<WorkerState>(
    () => ({
      notifications,
      unreadCount: notifications.filter((item) => item.unread).length,
      markRead: (id) =>
        setNotifications((items) =>
          items.map((item) => (item.id === id ? { ...item, unread: false } : item)),
        ),
      markTargetRead,
      markAllRead: () =>
        setNotifications((items) => items.map((item) => ({ ...item, unread: false }))),
      alert: notifications.find((item) => item.id === alertId && item.unread) ?? null,
      dismissAlert,

      requests,
      requestSessions,
      newRequestCount: Object.values(requestSessions).filter(({ status }) => status === 'new')
        .length,
      ...actions,

      profile,
      saveProfile,
      setOnline: (online) => changeSettings({ online }),
      availability,
      saveAvailability: (next) => changeSettings({ availability: next }),

      ...schedule,

      earnings,
      setMonthlyGoal: (goalPkr) => changeSettings({ monthlyGoalPkr: goalPkr }),

      supportQueries: support.queries,
      submitQuery: support.submitQuery,
      sendSupportMessage: support.sendSupportMessage,
    }),
    [
      notifications,
      alertId,
      dismissAlert,
      markTargetRead,
      requests,
      requestSessions,
      actions,
      profile,
      saveProfile,
      changeSettings,
      availability,
      schedule,
      earnings,
      support,
    ],
  );

  return <WorkerContext value={value}>{children}</WorkerContext>;
}

export function useWorker() {
  const state = use(WorkerContext);
  if (!state) throw new Error('useWorker must be used inside WorkerProvider');
  return state;
}

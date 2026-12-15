import { createContext, use, useCallback, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { t } from '../i18n';
import {
  bookingFromRequest,
  bookingSlot,
  findBookingType,
  sampleBookings,
  type Booking,
} from '../data/bookings';
import type { Earnings } from '../data/earnings';
import type { JobSession } from '../data/job';
import { isSupportKind, sampleNotifications, type AppNotification } from '../data/notifications';
import { sampleProfile, type WorkerProfile } from '../data/profile';
import { sampleRequests, type RequestSession } from '../data/requests';
import {
  formatSlot,
  sampleAvailability,
  slotsOverlap,
  type Availability,
  type TimeSlot,
} from '../data/schedule';
import type { SupportQuery } from '../data/support';
import { nextId } from './messages';
import { useEarnings } from './useEarnings';
import { DEFAULT_SESSION, useJobFlow } from './useJobFlow';
import { useRequestFlow, type NewNotification } from './useRequestFlow';
import { useSupportFlow } from './useSupportFlow';

type RequestActions = ReturnType<typeof useRequestFlow>['requestActions'];
type JobActions = ReturnType<typeof useJobFlow>['jobActions'];
type SupportActions = ReturnType<typeof useSupportFlow>['supportActions'];

type WorkerState = RequestActions &
  JobActions &
  SupportActions & {
    notifications: AppNotification[];
    unreadCount: number;
    markRead: (id: string) => void;
    /** Marks everything about one request, booking or support query as read. */
    markTargetRead: (targetId: string) => void;
    markAllRead: () => void;
    /** The notification shown as a banner, until it is read or dismissed. */
    alert: AppNotification | null;
    dismissAlert: () => void;

    requestSessions: Record<string, RequestSession>;
    /** Requests the worker has not answered. */
    newRequestCount: number;

    profile: WorkerProfile;
    saveProfile: (profile: WorkerProfile) => void;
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

/**
 * BACKEND(storage): everything here is kept in memory and resets when the app reloads,
 * except the payments and the monthly goal (`useEarnings`).
 */
export function WorkerProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [alertId, setAlertId] = useState<string | null>(null);
  const [profile, setProfile] = useState(sampleProfile);
  const [availability, setAvailability] = useState(sampleAvailability);

  const notify = useCallback((item: NewNotification) => {
    const added: AppNotification = {
      ...item,
      id: nextId('notification'),
      bookingType: isSupportKind(item.kind) ? null : findBookingType(item.targetId),
      section: 'today',
      time: 'Just now',
      unread: true,
    };
    setNotifications((items) => [added, ...items]);
    // BACKEND(push-alerts): the banner only works while the app is open.
    setAlertId(added.id);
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

  const { earnings, recordPayment, setMonthlyGoal } = useEarnings();
  const { requestSessions, requestActions } = useRequestFlow(notify);
  const { jobs, jobActions } = useJobFlow(notify, recordPayment);
  const { queries, supportActions } = useSupportFlow(notify);

  const schedule = useMemo(() => {
    const sessionFor = (id: string) => jobs[id] ?? DEFAULT_SESSION;
    const bookings = [
      ...sampleBookings,
      ...sampleRequests.flatMap((request) => {
        const { status, slot, agreedPricePkr } = requestSessions[request.id];
        return status === 'confirmed' && agreedPricePkr !== null
          ? [bookingFromRequest(request, slot, agreedPricePkr)]
          : [];
      }),
    ];

    // BACKEND(working-hours): this only checks bookings and proposals, not the working hours.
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
      for (const { id, customerName } of sampleRequests) {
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
  }, [jobs, requestSessions]);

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

      requestSessions,
      newRequestCount: Object.values(requestSessions).filter(({ status }) => status === 'new')
        .length,
      ...requestActions,

      profile: { ...profile, jobCount: earnings.lifetimeJobs },
      saveProfile: setProfile,
      availability,
      saveAvailability: setAvailability,

      ...schedule,
      ...jobActions,

      earnings,
      setMonthlyGoal,

      supportQueries: Object.values(queries).reverse(),
      ...supportActions,
    }),
    [
      notifications,
      alertId,
      dismissAlert,
      markTargetRead,
      requestSessions,
      requestActions,
      profile,
      availability,
      schedule,
      jobActions,
      earnings,
      setMonthlyGoal,
      queries,
      supportActions,
    ],
  );

  return <WorkerContext value={value}>{children}</WorkerContext>;
}

export function useWorker() {
  const state = use(WorkerContext);
  if (!state) throw new Error('useWorker must be used inside WorkerProvider');
  return state;
}

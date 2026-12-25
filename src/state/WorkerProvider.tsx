import { createContext, use, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import { t } from '../i18n';
import { useLiveRequests } from '../live/useLiveRequests';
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
import type { WorkerProfile } from '../data/profile';
import { sampleRequests, type BookingRequest, type RequestSession } from '../data/requests';
import {
  formatSlot,
  sampleAvailability,
  slotsOverlap,
  type Availability,
  type TimeSlot,
} from '../data/schedule';
import type { SupportQuery } from '../data/support';
import { useAuth } from './AuthProvider';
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

    /** Every request, the ones from the Customer app first. `requestSessions` has one for each. */
    requests: BookingRequest[];
    requestSessions: Record<string, RequestSession>;
    /** The request or booking comes from the Customer app, not from the sample data. */
    isLive: (id: string) => boolean;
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
 * The profile and the live bookings are on the server. BACKEND(storage): the rest is kept in memory
 * and resets when the app reloads, except the payments and the monthly goal (`useEarnings`).
 */
export function WorkerProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState(sampleNotifications);
  const [alertId, setAlertId] = useState<string | null>(null);
  const { profile, saveProfile, refreshProfile } = useAuth();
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
  const demoRequests = useRequestFlow(notify);
  const demoJobs = useJobFlow(notify, recordPayment);
  const live = useLiveRequests(notify, recordPayment);
  // The server counts a job when the customer confirms it.
  const completed = Object.values(live.jobs).filter(({ stage }) => stage === 'completed').length;
  useEffect(() => {
    if (completed > 0) refreshProfile();
  }, [completed, refreshProfile]);
  const requests = useMemo(() => [...live.requests, ...sampleRequests], [live.requests]);
  const requestSessions = useMemo(
    () => ({ ...demoRequests.requestSessions, ...live.sessions }),
    [demoRequests.requestSessions, live.sessions],
  );
  const jobs = useMemo(() => ({ ...demoJobs.jobs, ...live.jobs }), [demoJobs.jobs, live.jobs]);
  const { queries, supportActions } = useSupportFlow(notify);

  const { isLive, actions: liveActions } = live;
  const { requestActions: demoRequest } = demoRequests;
  const { jobActions: demoJob } = demoJobs;
  /** A step in a request from the Customer app goes to the server, any other to the demo. */
  const requestActions = useMemo((): RequestActions & JobActions => {
    const either =
      <Rest extends unknown[]>(
        real: (id: string, ...rest: Rest) => void,
        demo: (id: string, ...rest: Rest) => void,
      ) =>
      (id: string, ...rest: Rest) =>
        (isLive(id) ? real : demo)(id, ...rest);
    return {
      declineRequest: either(liveActions.declineRequest, demoRequest.declineRequest),
      showInterest: either(liveActions.showInterest, demoRequest.showInterest),
      sendOffer: either(liveActions.sendOffer, demoRequest.sendOffer),
      acceptOffer: either(liveActions.acceptOffer, demoRequest.acceptOffer),
      endNegotiation: either(liveActions.endNegotiation, demoRequest.endNegotiation),
      proposeTime: either(liveActions.proposeTime, demoRequest.proposeTime),
      acceptNewTime: either(liveActions.acceptNewTime, demoRequest.acceptNewTime),
      askForAnotherTime: either(liveActions.askForAnotherTime, demoRequest.askForAnotherTime),
      sendRequestMessage: either(liveActions.sendMessage, demoRequest.sendRequestMessage),
      // The stage of a live job is on the server, so it cannot be opened at another one.
      openStage: (id, stage) => {
        if (!isLive(id)) demoJob.openStage(id, stage);
      },
      depart: either(liveActions.depart, demoJob.depart),
      arrive: either(liveActions.arrive, demoJob.arrive),
      sendJobMessage: either(liveActions.sendMessage, demoJob.sendJobMessage),
      requestStart: (booking) =>
        isLive(booking.id) ? liveActions.requestStart(booking.id) : demoJob.requestStart(booking),
      requestCompletion: (booking) =>
        isLive(booking.id)
          ? liveActions.requestCompletion(booking.id)
          : demoJob.requestCompletion(booking),
    };
  }, [demoJob, demoRequest, isLive, liveActions]);

  const schedule = useMemo(() => {
    const sessionFor = (id: string) => jobs[id] ?? DEFAULT_SESSION;
    const bookings = [
      ...sampleBookings,
      ...requests.flatMap((request) => {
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
      isLive,
      newRequestCount: Object.values(requestSessions).filter(({ status }) => status === 'new')
        .length,
      ...requestActions,

      profile,
      saveProfile,
      availability,
      saveAvailability: setAvailability,

      ...schedule,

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
      requests,
      requestSessions,
      isLive,
      requestActions,
      profile,
      saveProfile,
      availability,
      schedule,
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

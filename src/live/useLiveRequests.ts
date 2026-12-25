import { useCallback, useEffect, useMemo } from 'react';

import type { Payment } from '../data/earnings';
import type { ChatImage, ChatMessage, JobSession } from '../data/job';
import {
  aliKhan,
  type BookingRequest,
  type RequestSession,
  type TimeHold,
} from '../data/requests';
import { dayFromDate, formatSlot, slotWithDate, type TimeSlot } from '../data/schedule';
import { t } from '../i18n';
import { photoUrl } from '../services/api';
import { useToday } from '../state/hooks';
import type { NewNotification } from '../state/useRequestFlow';
import { formatClock, formatPkr, formatWeekday } from '../utils/format';
import type { LiveBooking, LiveEvent, LiveMessage } from './server';
import { useLiveSync } from './useLiveSync';

/** Name of the work in the job details, by category. */
const SERVICES: Record<string, string> = { Plumber: 'Plumbing' };

/** The server sends real dates: "Thursday, Dec 25" is "Today" or "Thursday" in this app. */
const toSlot = (slot: TimeSlot): TimeSlot => ({ ...slot, day: dayFromDate(slot.day) });

function receivedAgo(createdAt: number) {
  const minutes = Math.floor((Date.now() - createdAt) / 60_000);
  if (minutes < 1) return 'Just now';
  return minutes < 60
    ? t('{minutes}m ago', { minutes })
    : t('{hours}h ago', { hours: Math.floor(minutes / 60) });
}

const toRequest = (live: LiveBooking): BookingRequest => ({
  // BACKEND(profile-photos): every live customer has the photo of the demo customer.
  ...aliKhan,
  id: live.id,
  jobNumber: live.jobNumber,
  received: receivedAgo(live.createdAt),
  category: live.category,
  service: SERVICES[live.category] ?? live.category,
  slot: toSlot(live.requestedSlot),
  location: live.location,
  estimatePkr: live.estimatePkr,
  description: live.description,
  customerName: live.customerName,
  firstMessage: live.description,
});

const toMessages = (messages: LiveMessage[]) =>
  messages.flatMap(({ from, stage, image, ...message }): ChatMessage[] =>
    // This app writes its own notes about the job.
    from === 'system'
      ? []
      : [
          {
            ...message,
            from,
            stage: stage ?? undefined,
            image: image && { ...image, uri: photoUrl(image.path) },
            time: formatClock(message.sentAt),
          },
        ],
  );

const toSession = (live: LiveBooking): RequestSession => ({
  status: live.status,
  offer: live.offer,
  agreedPricePkr: live.agreedPricePkr,
  slot: toSlot(live.slot),
  proposal: live.proposal && toSlot(live.proposal),
  hold: live.hold && ({ ...live.hold, refused: toSlot(live.hold.refused) } as TimeHold),
  notYetCount: live.notYetCount,
  missedReplies: live.missedReplies,
  messages: toMessages(live.messages.filter(({ stage }) => stage === null)),
});

function toJob({ job, messages }: LiveBooking): JobSession {
  const { startedAt, finishedAt, completedAt } = job;
  return {
    stage: job.stage,
    startRequested: job.startRequested,
    departedAt: job.departedAt,
    startedAt: startedAt === null ? '' : formatClock(startedAt),
    startedDay: startedAt === null ? '' : formatWeekday(startedAt),
    elapsed:
      startedAt === null || finishedAt === null ? 0 : Math.floor((finishedAt - startedAt) / 1000),
    runningSince: finishedAt === null ? startedAt : null,
    completedAt: completedAt === null ? '' : formatClock(completedAt),
    sent: toMessages(messages.filter(({ stage }) => stage !== null)),
  };
}

/** What the worker reads when the customer, or the clock, did something. */
function describe({ type, data }: LiveEvent, live: LiveBooking): NewNotification | null {
  const { customerName } = live;
  const about = { text: `${customerName} ▪ ${live.description}` };
  const targetId = live.id;
  const price = formatPkr(data.amountPkr ?? 0);
  const openChat = { action: t('Open chat'), targetId };
  const viewJob = { action: t('View job'), targetId };
  const strong = (text: string) => ({ text, strong: true });

  switch (type) {
    case 'requested':
      return {
        kind: 'scheduledRequest',
        title: t('New scheduled booking request'),
        lines: [
          strong(`${t(live.category)} ▪ ${formatSlot(toSlot(live.requestedSlot))}`),
          { text: live.location, pin: true },
          about,
        ],
        action: t('View request'),
        targetId,
      };
    case 'offer':
      return {
        kind: 'counteroffer',
        title: t('Customer sent a price counteroffer'),
        lines: [
          strong(
            t('{customerName} offered {price} (Your offer: {price2})', {
              customerName,
              price,
              price2: formatPkr(data.previousPkr ?? 0),
            }),
          ),
          about,
        ],
        ...openChat,
      };
    case 'acceptOffer':
      return {
        kind: 'priceAgreed',
        title: t('Price agreed: {price}', { price }),
        lines: [strong(t('Now send a time to {customerName}.', { customerName })), about],
        ...openChat,
      };
    case 'endNegotiation':
      return {
        kind: 'requestEnded',
        title: t('Request ended'),
        lines: [strong(t('The customer did not agree on a price.')), about],
        ...openChat,
      };
    case 'acceptTime':
      return {
        kind: 'scheduleAccepted',
        title: t('Customer accepted the proposed schedule'),
        lines: [
          strong(
            t('Booking scheduled for {slot}', { slot: formatSlot(toSlot(data.slot ?? live.slot)) }),
          ),
          about,
        ],
        action: t('View booking'),
        targetId,
      };
    case 'refuseTime':
      return {
        kind: 'schedulePending',
        title: t('Customer said “Not yet” to your time'),
        lines: [strong(t('They have to propose a new time now')), about],
        ...openChat,
      };
    case 'proposeTime':
      return {
        kind: 'schedulePending',
        title: t('Customer proposed a new time'),
        lines: [strong(formatSlot(toSlot(data.slot ?? live.slot))), about],
        ...openChat,
      };
    case 'timeMissed':
      return {
        kind: 'schedulePending',
        title: t('Customer did not propose a new time'),
        lines: [strong(t('Request again or contact support')), about],
        ...openChat,
      };
    case 'timeEnded':
      return {
        kind: 'requestEnded',
        title: t('Request ended'),
        lines: [strong(t('The customer didn’t propose a time')), about],
        ...openChat,
      };
    case 'confirmStart':
      return {
        kind: 'jobStarted',
        title: t('Job started'),
        lines: [strong(t('The customer approved. The timer is running.')), about],
        ...viewJob,
      };
    case 'refuseStart':
      return {
        kind: 'message',
        title: t('Customer is not ready yet'),
        lines: [strong(t('Wait a little, then ask to start again.')), about],
        ...viewJob,
      };
    case 'confirmCompletion':
      return {
        kind: 'jobConfirmed',
        title: t('Customer confirmed job completion'),
        lines: [strong(t('Job completed')), about],
        ...viewJob,
      };
    case 'rate':
      return {
        kind: 'jobConfirmed',
        title: t('{customerName} gave you {rating} of 5 stars', {
          customerName,
          rating: data.rating ?? 0,
        }),
        lines: [strong(t('Job completed')), about],
        ...viewJob,
      };
    case 'message':
      return {
        kind: 'message',
        title: t('New message from a customer'),
        lines: [strong(`${customerName}: “${data.photo ? t('Photo') : (data.text ?? '')}”`)],
        ...openChat,
      };
    default:
      return null;
  }
}

/**
 * The requests and jobs that come from the Customer app through the server. They sit next to the
 * sample ones, which the demo timers in `useRequestFlow` and `useJobFlow` play.
 */
export function useLiveRequests(
  notify: (notification: NewNotification) => void,
  recordPayment: (payment: Payment) => void,
) {
  const onEvent = useCallback(
    (event: LiveEvent, live: LiveBooking) => {
      const item = describe(event, live);
      if (item) notify(item);
    },
    [notify],
  );
  const { bookings, read, step } = useLiveSync('worker', onEvent);
  const today = useToday();

  // The customer pays the worker directly, so a confirmed job counts as earned.
  useEffect(() => {
    for (const { id, agreedPricePkr, job } of bookings) {
      if (job.completedAt !== null && agreedPricePkr !== null) {
        recordPayment({ bookingId: id, amountPkr: agreedPricePkr, completedAt: job.completedAt });
      }
    }
  }, [bookings, recordPayment]);

  const actions = useMemo(() => {
    const offered = (id: string) => formatPkr(read(id)?.offer?.amountPkr ?? 0);
    return {
      declineRequest: (id: string) => step(id, { type: 'decline' }),
      showInterest: (id: string) => step(id, { type: 'interested' }),
      sendOffer: (id: string, amountPkr: number) => {
        const price = formatPkr(amountPkr);
        step(id, {
          type: 'offer',
          amountPkr,
          text: read(id)?.offer
            ? t('I can do it for {price}.', { price })
            : t('Assalam o Alaikum! I can do the work. My offer is {price}.', { price }),
        });
      },
      acceptOffer: (id: string) =>
        step(id, {
          type: 'acceptOffer',
          text: t('Agreed, {price} works.', { price: offered(id) }),
        }),
      endNegotiation: (id: string) =>
        step(id, { type: 'endNegotiation', text: t('Sorry, we can’t agree on a price.') }),
      proposeTime: (id: string, slot: TimeSlot) => {
        const dated = slotWithDate(slot);
        step(id, {
          type: 'proposeTime',
          slot: dated,
          text: t('Would {slot} work for you?', { slot: formatSlot(dated) }),
        });
      },
      acceptNewTime: (id: string) => {
        const slot = read(id)?.slot;
        if (!slot) return;
        step(id, {
          type: 'acceptNewTime',
          text: t('{slot} works for me. See you then.', { slot: formatSlot(slot) }),
        });
      },
      askForAnotherTime: (id: string) =>
        step(id, {
          type: 'askForAnotherTime',
          text: t('I’m not free then. Please suggest another time.'),
        }),
      sendMessage: (id: string, text: string, image?: ChatImage) =>
        step(id, {
          type: 'message',
          text,
          image: image?.base64
            ? { base64: image.base64, width: image.width, height: image.height }
            : undefined,
        }),
      depart: (id: string) =>
        step(id, {
          type: 'depart',
          text: t('On my way.'),
          note: t('Departed for your location.'),
        }),
      arrive: (id: string) => step(id, { type: 'arrive', text: t('I’m here.') }),
      requestStart: (id: string) => step(id, { type: 'requestStart' }),
      requestCompletion: (id: string) =>
        step(id, { type: 'requestCompletion', text: t('The work is done. Please have a look.') }),
    };
  }, [read, step]);

  const mapped = useMemo(
    () => ({
      /** The days have new names after midnight. */
      today,
      requests: bookings.map(toRequest),
      sessions: Object.fromEntries(bookings.map((live) => [live.id, toSession(live)])),
      jobs: Object.fromEntries(bookings.map((live) => [live.id, toJob(live)])),
    }),
    [bookings, today],
  );
  const isLive = useCallback((id: string) => read(id) !== undefined, [read]);

  return { ...mapped, isLive, actions };
}

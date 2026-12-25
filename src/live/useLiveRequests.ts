import { useCallback, useMemo } from 'react';

import type { Payment } from '../data/earnings';
import type { ChatImage, JobSession } from '../data/job';
import type { AppNotification } from '../data/notifications';
import type { BookingRequest, RequestSession, TimeHold } from '../data/requests';
import { dayFromDate, formatSlot, slotWithDate, type TimeSlot } from '../data/schedule';
import { t } from '../i18n';
import { photoUrl } from '../services/api';
import { useToday } from '../state/hooks';
import { formatClock, formatPkr, formatWeekday } from '../utils/format';
import { describeQuery, type SupportCategory } from '../data/support';
import type { LiveBooking, LiveEvent, LiveMessage, LiveQuery } from './server';
import { toMessage } from './messages';
import { useLiveSupport } from './useLiveSupport';
import { useLiveSync, type OnEvent } from './useLiveSync';

/** Name of the work in the job details, by category. */
const SERVICES: Record<string, string> = { Plumber: 'Plumbing' };

type NewNotification = Pick<AppNotification, 'kind' | 'title' | 'lines' | 'action' | 'targetId'>;

/** The server sends real dates: "Thursday, Dec 25" is "Today" or "Thursday" in this app. */
const toSlot = (slot: TimeSlot): TimeSlot => ({
  ...slot,
  day: dayFromDate(slot.day),
});

function receivedAgo(createdAt: number) {
  const minutes = Math.floor((Date.now() - createdAt) / 60_000);
  if (minutes < 1) return 'Just now';
  return minutes < 60
    ? t('{minutes}m ago', { minutes })
    : t('{hours}h ago', { hours: Math.floor(minutes / 60) });
}

const toRequest = (live: LiveBooking): BookingRequest => ({
  // Without a photo the circle stays empty.
  avatar: {
    uri: live.customerPhoto ? photoUrl(live.customerPhoto) : undefined,
  },
  id: live.id,
  jobNumber: live.jobNumber,
  received: receivedAgo(live.createdAt),
  category: live.category,
  service: SERVICES[live.category] ?? live.category,
  slot: live.type === 'urgent' ? null : toSlot(live.requestedSlot),
  location: live.location,
  estimatePkr: live.estimatePkr,
  description: live.description,
  customerName: live.customerName,
  firstMessage: live.description,
});

const toMessages = (messages: LiveMessage[]) =>
  // This app writes its own notes about the job.
  messages.filter(({ from }) => from !== 'system').map(toMessage);

const toSession = (live: LiveBooking): RequestSession => ({
  status: live.status,
  offer: live.offer,
  agreedPricePkr: live.agreedPricePkr,
  slot: live.type === 'urgent' ? null : toSlot(live.slot),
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
      if (live.type === 'urgent') {
        return {
          kind: 'urgentRequest',
          title: t('New urgent booking request'),
          lines: [
            strong(`${t(live.category)} ▪ ${t('Immediate')}`),
            { text: live.location, pin: true },
            about,
          ],
          action: t('View request'),
          targetId,
        };
      }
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
    case 'expired':
      return {
        kind: 'requestEnded',
        title: t('Request ended'),
        lines: [strong(t('You did not answer in time.')), about],
        ...openChat,
      };
    case 'acceptOffer':
      if (live.type === 'urgent') {
        return {
          kind: 'bookingConfirmed',
          title: t('Urgent booking confirmed'),
          lines: [strong(t('Go as soon as you can.')), about],
          action: t('View booking'),
          targetId,
        };
      }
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
            t('Booking scheduled for {slot}', {
              slot: formatSlot(toSlot(data.slot ?? live.slot)),
            }),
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

/** What Admin did with a support query. */
function describeSupport({ type, data }: LiveEvent, query: LiveQuery): NewNotification {
  const about = {
    text: describeQuery({
      category: query.category as SupportCategory,
      referenceId: query.referenceId,
    }),
  };
  return type === 'supportAccepted'
    ? {
        kind: 'supportAccepted',
        title: t('Admin accepted your support query'),
        lines: [
          {
            text: t('You can now chat with Apna Mistri Admin Support.'),
            strong: true,
          },
          about,
        ],
        action: t('Open chat'),
        targetId: query.id,
      }
    : {
        kind: 'supportMessage',
        title: t('New message from Admin Support'),
        lines: [{ text: data.text ?? '', strong: true }, about],
        action: t('Reply'),
        targetId: query.id,
      };
}

/** `sentAt` and `isNews` tell the news from what happened before the app was opened. */
export type AddNotification = (
  item: NewNotification & Pick<AppNotification, 'bookingType'>,
  sentAt: number,
  isNews: boolean,
) => void;

/** The requests, jobs and support queries of the worker. The server keeps them. */
export function useLiveRequests(add: AddNotification) {
  const onEvent: OnEvent = useCallback(
    (event, about, isNews) => {
      if ('query' in about) {
        add({ ...describeSupport(event, about.query), bookingType: null }, event.at, isNews);
        return;
      }
      const item = describe(event, about.booking);
      if (item) add({ ...item, bookingType: about.booking.type }, event.at, isNews);
    },
    [add],
  );
  const { bookings, support, read, save, step } = useLiveSync('worker', onEvent);
  const today = useToday();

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
            : t('Assalam o Alaikum! I can do the work. My offer is {price}.', {
                price,
              }),
        });
      },
      acceptOffer: (id: string) =>
        step(id, {
          type: 'acceptOffer',
          text: t('Agreed, {price} works.', { price: offered(id) }),
        }),
      endNegotiation: (id: string) =>
        step(id, {
          type: 'endNegotiation',
          text: t('Sorry, we can’t agree on a price.'),
        }),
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
          text: t('{slot} works for me. See you then.', {
            slot: formatSlot(slot),
          }),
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
        step(id, {
          type: 'requestCompletion',
          text: t('The work is done. Please have a look.'),
        }),
    };
  }, [read, step]);

  const mapped = useMemo(
    () => ({
      /** The days have new names after midnight. */
      today,
      requests: bookings.map(toRequest),
      sessions: Object.fromEntries(bookings.map((live) => [live.id, toSession(live)])),
      jobs: Object.fromEntries(bookings.map((live) => [live.id, toJob(live)])),
      // The customer pays the worker directly, so a confirmed job counts as earned.
      payments: bookings.flatMap(({ id, agreedPricePkr, job }): Payment[] =>
        job.completedAt === null || agreedPricePkr === null
          ? []
          : [
              {
                bookingId: id,
                amountPkr: agreedPricePkr,
                completedAt: job.completedAt,
              },
            ],
      ),
    }),
    [bookings, today],
  );

  return { ...mapped, actions, support: useLiveSupport(support, save) };
}

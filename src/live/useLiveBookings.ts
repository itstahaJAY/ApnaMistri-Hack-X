import { useCallback, useMemo } from 'react';

import type { Booking, BookingStatus, NewBooking } from '../data/bookings';
import type { Category } from '../data/categories';
import { jobSeconds, type ChatImage, type ChatMessage } from '../data/job';
import type { Search } from '../data/search';
import { firstName, sampleWorkers } from '../data/workers';
import { t } from '../i18n';
import { nextId } from '../state/messages';
import type { NewNotification, Notify } from '../state/useBookingFlow';
import { formatSlot, type TimeSlot } from '../utils/bookingTimes';
import { formatClock, formatDuration, formatPkr } from '../utils/format';
import { photoUrl, sendBooking, type LiveBooking, type LiveEvent, type LiveMessage } from './server';
import { useLiveSync } from './useLiveSync';

/**
 * The worker who uses the Worker app (its demo account). Requests to them go to the server; the
 * other sample workers still answer by themselves.
 */
const LIVE_WORKER_ID = 'usman-ahmed';

export const isForLiveWorker = ({ type, worker }: NewBooking) =>
  type === 'scheduled' && worker.id === LIVE_WORKER_ID;

const STATUS: Record<LiveBooking['status'], BookingStatus> = {
  new: 'waiting',
  negotiating: 'negotiating',
  priceAgreed: 'timePending',
  confirmed: 'confirmed',
  declined: 'declined',
  ended: 'ended',
};

const toMessage = ({ id, from, text, note, image, sentAt }: LiveMessage): ChatMessage => ({
  id,
  from,
  text,
  note,
  image: image && { uri: photoUrl(image.path), width: image.width, height: image.height },
  sentAt,
  time: formatClock(sentAt),
});

/** The photos of the workers are inside the app, so the server only keeps the rest of a search. */
type SavedSearch = Omit<Search, 'worker' | 'offers' | 'date'> & { date: string };

function toBooking(live: LiveBooking): Booking {
  const worker = sampleWorkers.find(({ id }) => id === live.workerId) ?? sampleWorkers[0];
  const search = live.search as SavedSearch;
  return {
    id: live.id,
    type: 'scheduled',
    status: STATUS[live.status],
    worker,
    category: live.category as Category,
    location: live.location,
    slot: live.slot,
    description: live.description,
    agreedPricePkr: live.agreedPricePkr,
    messages: live.messages.map(toMessage),
    search: { ...search, date: new Date(search.date), worker, offers: sampleWorkers },
    offer: live.offer,
    proposal: live.proposal,
    hold: live.hold,
    notYetCount: live.notYetCount,
    missedReplies: live.missedReplies,
    job: live.job,
  };
}

/** What the customer reads when the worker, or the clock, did something. */
function describe({ type, data }: LiveEvent, booking: Booking): NewNotification | null {
  const name = firstName(booking.worker);
  const price = formatPkr(data.amountPkr ?? 0);
  switch (type) {
    case 'interested':
      return {
        icon: 'message-text',
        title: t('{name} wants to do the job', { name }),
        text: t('They will send you their price.'),
      };
    case 'decline':
      return {
        icon: 'close-circle',
        title: t('{name} declined your request', { name }),
        text: t('Your search is saved. You can choose another worker.'),
      };
    case 'offer':
      return {
        icon: 'cash-multiple',
        title: t('{name} sent a new price', { name }),
        text: data.previousPkr
          ? t('{price} (you offered {price2})', { price, price2: formatPkr(data.previousPkr) })
          : t('Their offer is {price}. Agree on the price in the chat.', { price }),
      };
    case 'acceptOffer':
      return {
        icon: 'check-circle-outline',
        title: t('Price agreed: {price}', { price }),
        text: t('{name} sends you a time to approve next.', { name }),
      };
    case 'endNegotiation':
      return {
        icon: 'close-circle',
        title: t('Your request ended'),
        text: t('{name} could not agree on a price. You can choose another worker.', { name }),
      };
    case 'proposeTime':
      return data.slot
        ? {
            icon: 'calendar-clock',
            title: t('{name} sent a time', { name }),
            text: t('{slot}. Accept it to confirm the booking.', { slot: formatSlot(data.slot) }),
          }
        : null;
    case 'acceptNewTime':
      return {
        icon: 'check-decagram',
        title: t('Booking confirmed'),
        text: formatSlot(booking.slot),
      };
    case 'askForAnotherTime':
      return {
        icon: 'calendar-clock',
        title: t('{name} isn’t free at that time', { name }),
        text: t('Propose another time before the countdown ends.'),
      };
    case 'timeMissed':
      return {
        icon: 'clock-outline',
        title: t('You didn’t propose a new time'),
        text: t('{name} can ask you again.', { name }),
      };
    case 'timeEnded':
      return {
        icon: 'close-circle',
        title: t('Your request ended'),
        text: t('No new time was proposed. You can choose another worker.'),
      };
    case 'depart':
      return {
        icon: 'map-marker',
        title: t('{name} is on the way', { name }),
        text: t('You can follow them on the map.'),
      };
    case 'arrive':
      return {
        icon: 'map-marker-check',
        title: t('{name} has arrived', { name }),
        text: t('They will ask you to start the job.'),
      };
    case 'requestStart':
      return {
        icon: 'tools',
        title: t('{name} wants to start the job', { name }),
        text: t('Confirm the start when you are ready.'),
      };
    case 'requestCompletion':
      return {
        icon: 'check-circle-outline',
        title: t('{name} marked the work done', { name }),
        text: t('Check the work and confirm that it is completed.'),
      };
    case 'message':
      return {
        icon: 'message-text',
        title: t('New message from {name}', { name }),
        text: data.photo ? t('Photo') : (data.text ?? ''),
      };
    default:
      return null;
  }
}

/** The scheduled bookings with the worker who uses the Worker app. The server keeps them. */
export function useLiveBookings(notify: Notify, customerName: string) {
  const onEvent = useCallback(
    (event: LiveEvent, live: LiveBooking) => {
      const booking = toBooking(live);
      const item = describe(event, booking);
      if (item) notify(booking, item);
    },
    [notify],
  );
  const { bookings, read, save, step } = useLiveSync('customer', onEvent);

  const actions = useMemo(
    () => ({
      /** Sends a request to the worker. Null when the server could not be reached. */
      addBooking: async (booking: NewBooking) => {
        const id = nextId('booking');
        const { worker, category, location, description, slot, search } = booking;
        const { worker: _worker, offers: _offers, ...savedSearch } = search;
        const saved = await save(() =>
          sendBooking({
            id,
            customerName,
            workerId: worker.id,
            category,
            location,
            description,
            slot,
            estimatePkr: worker.offerPkr,
            search: savedSearch,
          }),
        );
        return saved ? id : null;
      },
      removeBooking: (id: string) => step(id, { type: 'remove' }),
      acceptOffer: (id: string) =>
        step(id, {
          type: 'acceptOffer',
          text: t('Agreed, {price} works for me.', {
            price: formatPkr(read(id)?.offer?.amountPkr ?? 0),
          }),
        }),
      sendOffer: (id: string, amountPkr: number) =>
        step(id, {
          type: 'offer',
          amountPkr,
          text: t('Would {price} work for you?', { price: formatPkr(amountPkr) }),
        }),
      endNegotiation: (id: string) =>
        step(id, { type: 'endNegotiation', text: t('Sorry, we can’t agree on a price.') }),
      acceptTime: (id: string) =>
        step(id, {
          type: 'acceptTime',
          slot: read(id)?.proposal ?? undefined,
          text: t('That works for me. See you then!'),
        }),
      refuseTime: (id: string) =>
        step(id, {
          type: 'refuseTime',
          slot: read(id)?.proposal ?? undefined,
          text: t('Not yet, that time doesn’t work for me.'),
        }),
      proposeTime: (id: string, slot: TimeSlot) =>
        step(id, {
          type: 'proposeTime',
          slot,
          text: t('Could you do {slot} instead?', { slot: formatSlot(slot) }),
        }),
      sendMessage: (id: string, text: string, image?: ChatImage) =>
        step(id, {
          type: 'message',
          text,
          image: image?.base64
            ? { base64: image.base64, width: image.width, height: image.height }
            : undefined,
        }),
      confirmStart: (id: string) =>
        step(id, {
          type: 'confirmStart',
          text: t('Job started ▪ {time}', { time: formatClock(Date.now()) }),
        }),
      refuseStart: (id: string) =>
        step(id, { type: 'refuseStart', text: t('Not yet, please wait a little.') }),
      confirmCompletion: (id: string) => {
        const job = read(id)?.job;
        if (!job) return;
        step(id, {
          type: 'confirmCompletion',
          text: t('Job completed ▪ {duration}', { duration: formatDuration(jobSeconds(job)) }),
        });
      },
      rateWorker: (id: string, rating: number) => step(id, { type: 'rate', rating }),
    }),
    [customerName, read, save, step],
  );

  return {
    bookings: useMemo(() => bookings.map(toBooking), [bookings]),
    isLive: useCallback((id: string) => read(id) !== undefined, [read]),
    actions,
  };
}

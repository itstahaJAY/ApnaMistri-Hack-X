import { useMemo } from 'react';

import type { AppNotification } from '../data/notifications';
import {
  demoReplies,
  isClosed,
  MAX_MISSED_REPLIES,
  NEW_TIME_LIMIT_MS,
  type Booking,
  type NewBooking,
  type TimeHold,
} from '../data/bookings';
import { newJob, type ChatImage } from '../data/job';
import { firstName } from '../data/workers';
import { formatSlot, hourLater, type TimeSlot } from '../utils/bookingTimes';
import { formatPkr } from '../utils/format';
import { useTimers, type Records } from './hooks';
import { createMessage, nextId } from './messages';

/**
 * BACKEND(worker-reply, price-reply, time-reply), demo only: the worker answers by itself after
 * this long. Replace the `later` calls below with the real worker events.
 */
const DEMO_ANSWER_MS = 6000;
const DEMO_PRICE_REPLY_MS = 2500;
const DEMO_SEND_TIME_MS = 3000;
const DEMO_TIME_REPLY_MS = 3500;

export type NewNotification = Pick<AppNotification, 'icon' | 'title' | 'text'>;
/** Tells the customer what the worker of a booking did. */
export type Notify = (booking: Booking, alert: NewNotification) => void;

/**
 * The customer's bookings, and the talk that turns a scheduled request into one. Price first, then
 * time: the booking is confirmed when both sides agree on the two.
 *
 * When the customer answers "Not yet" to a time, they have to propose another one before
 * `NEW_TIME_LIMIT_MS` runs out, and the worker accepts it or asks for another. Letting the time run
 * out `MAX_MISSED_REPLIES` times ends the request. A confirmed booking never ends by itself.
 */
export function useBookingFlow(
  { read, add, remove, patch }: Records<Booking>,
  notify: Notify,
  /** Called with the ID of each booking that gets confirmed. */
  onConfirmed: (id: string) => void,
) {
  const later = useTimers();

  return useMemo(() => {
    const say = (id: string, from: 'worker' | 'customer', text: string, image?: ChatImage) => [
      ...(read(id)?.messages ?? []),
      createMessage(from, text, image),
    ];

    const workerAnswersRequest = (id: string) => {
      const booking = read(id);
      if (booking?.status !== 'waiting') return;
      const { worker, description } = booking;
      const name = firstName(worker);

      if (demoReplies[worker.id]?.declines) {
        patch(id, { status: 'declined' });
        notify(booking, {
          icon: 'close-circle',
          title: `${name} declined your request`,
          text: 'Your search is saved. You can choose another worker.',
        });
        return;
      }

      const price = formatPkr(worker.offerPkr);
      patch(id, {
        status: 'negotiating',
        offer: { from: 'worker', amountPkr: worker.offerPkr },
        messages: [
          createMessage('customer', description),
          createMessage('worker', `Assalam o Alaikum! I can do the work. My offer is ${price}.`),
        ],
      });
      notify(booking, {
        icon: 'message-text',
        title: `${name} wants to do the job`,
        text: `Their offer is ${price}. Agree on the price in the chat.`,
      });
    };

    const agree = (id: string, amountPkr: number, from: 'worker' | 'customer') => {
      patch(id, {
        status: 'timePending',
        agreedPricePkr: amountPkr,
        offer: null,
        messages: say(id, from, `Agreed, ${formatPkr(amountPkr)} works for me.`),
      });
      later(() => {
        const booking = read(id);
        if (!booking) return;
        const moves = demoReplies[booking.worker.id]?.movesTime;
        workerSendsTime(id, moves ? hourLater(booking.slot) : booking.slot);
      }, DEMO_SEND_TIME_MS);
    };

    const workerAnswersOffer = (id: string, offer: Booking['offer']) => {
      const booking = read(id);
      if (booking?.status !== 'negotiating' || !offer || booking.offer !== offer) return;
      const { worker } = booking;
      const name = firstName(worker);

      const between = Math.ceil((worker.offerPkr + offer.amountPkr) / 200) * 100;
      if (
        demoReplies[worker.id]?.countersOnce &&
        between < worker.offerPkr &&
        !booking.messages.some(({ text }) => text === lowerOffer(between))
      ) {
        patch(id, {
          offer: { from: 'worker', amountPkr: between },
          messages: say(id, 'worker', lowerOffer(between)),
        });
        notify(booking, {
          icon: 'cash-multiple',
          title: `${name} sent a new price`,
          text: `${formatPkr(between)} (you offered ${formatPkr(offer.amountPkr)})`,
        });
        return;
      }
      agree(id, offer.amountPkr, 'worker');
      notify(booking, {
        icon: 'check-circle-outline',
        title: `Price agreed: ${formatPkr(offer.amountPkr)}`,
        text: `${name} sends you a time to approve next.`,
      });
    };

    /** The time waits for the customer's answer. It can be the requested one or another. */
    const workerSendsTime = (id: string, slot: TimeSlot) => {
      const booking = read(id);
      if (booking?.status !== 'timePending' || booking.proposal) return;
      if (booking.hold && booking.hold.status !== 'expired') return;
      patch(id, {
        proposal: slot,
        hold: null,
        messages: say(id, 'worker', `Would ${formatSlot(slot)} work for you?`),
      });
      notify(booking, {
        icon: 'calendar-clock',
        title: `${firstName(booking.worker)} sent a time`,
        text: `${formatSlot(slot)}. Accept it to confirm the booking.`,
      });
    };

    /** Gives the customer a fresh countdown to propose a time. */
    const waitForNewTime = (id: string, refused: TimeSlot, attempt: number) => {
      // BACKEND(time-limit): the server should own this deadline; the phone only shows it.
      const hold: TimeHold = {
        status: 'waiting',
        refused,
        attempt,
        deadline: Date.now() + NEW_TIME_LIMIT_MS,
      };
      patch(id, { hold });

      later(() => {
        const booking = read(id);
        if (booking?.hold !== hold) return;
        const missedReplies = booking.missedReplies + 1;
        const name = firstName(booking.worker);
        if (missedReplies >= MAX_MISSED_REPLIES) {
          patch(id, { status: 'ended', hold: null, missedReplies });
          notify(booking, {
            icon: 'close-circle',
            title: 'Your request ended',
            text: 'No new time was proposed. You can choose another worker.',
          });
          return;
        }
        patch(id, { hold: { status: 'expired', refused, attempt }, missedReplies });
        notify(booking, {
          icon: 'clock-outline',
          title: 'You didn’t propose a new time',
          text:
            missedReplies === MAX_MISSED_REPLIES - 1
              ? `${name} can ask once more. The next miss ends this request.`
              : `${name} can ask you again.`,
        });
        later(() => workerSendsTime(id, refused), DEMO_TIME_REPLY_MS);
      }, NEW_TIME_LIMIT_MS);
    };

    const workerAnswersTime = (id: string, hold: TimeHold) => {
      const booking = read(id);
      if (booking?.hold !== hold) return;
      const name = firstName(booking.worker);

      if (demoReplies[booking.worker.id]?.refusesFirstTime && hold.attempt === 1) {
        patch(id, {
          messages: say(id, 'worker', 'I’m not free then. Please suggest another time.'),
        });
        notify(booking, {
          icon: 'calendar-clock',
          title: `${name} isn’t free at that time`,
          text: 'Propose another time before the countdown ends.',
        });
        waitForNewTime(id, hold.refused, hold.attempt + 1);
        return;
      }
      const when = formatSlot(booking.slot);
      patch(id, {
        status: 'confirmed',
        hold: null,
        messages: say(id, 'worker', `${when} works for me. See you then.`),
      });
      notify(booking, { icon: 'check-decagram', title: 'Booking confirmed', text: when });
      onConfirmed(id);
    };

    return {
      /** Saves a booking and returns its ID. A scheduled request goes to the worker. */
      addBooking: (booking: NewBooking) => {
        const id = nextId('booking');
        if (booking.search.replaces) remove(booking.search.replaces);
        add({
          ...booking,
          id,
          offer: null,
          proposal: null,
          hold: null,
          notYetCount: 0,
          missedReplies: 0,
          job: newJob(),
        });
        if (booking.status === 'confirmed') onConfirmed(id);
        else later(() => workerAnswersRequest(id), DEMO_ANSWER_MS);
        return id;
      },
      /** Takes a request that did not work out off the list. */
      removeBooking: (id: string) => {
        const booking = read(id);
        if (booking && isClosed(booking)) remove(id);
      },
      acceptOffer: (id: string) => {
        const booking = read(id);
        if (booking?.status !== 'negotiating' || booking.offer?.from !== 'worker') return;
        agree(id, booking.offer.amountPkr, 'customer');
      },
      sendOffer: (id: string, amountPkr: number) => {
        const booking = read(id);
        if (booking?.status !== 'negotiating' || booking.offer?.from !== 'worker') return;
        const offer = { from: 'customer', amountPkr } as const;
        patch(id, {
          offer,
          messages: say(id, 'customer', `Would ${formatPkr(amountPkr)} work for you?`),
        });
        later(() => workerAnswersOffer(id, offer), DEMO_PRICE_REPLY_MS);
      },
      // BACKEND(request-ended): tell the worker that the customer stopped.
      endNegotiation: (id: string) => {
        if (read(id)?.status !== 'negotiating') return;
        patch(id, {
          status: 'ended',
          offer: null,
          messages: say(id, 'customer', 'Sorry, we can’t agree on a price.'),
        });
      },
      /** Accepts the worker's time, which confirms the booking. */
      acceptTime: (id: string) => {
        const booking = read(id);
        if (booking?.status !== 'timePending' || !booking.proposal) return;
        patch(id, {
          status: 'confirmed',
          slot: booking.proposal,
          proposal: null,
          messages: say(id, 'customer', 'That works for me. See you then!'),
        });
        onConfirmed(id);
      },
      /** "Not yet": the customer has to propose another time before the countdown ends. */
      refuseTime: (id: string) => {
        const booking = read(id);
        if (booking?.status !== 'timePending' || !booking.proposal) return;
        patch(id, {
          proposal: null,
          notYetCount: booking.notYetCount + 1,
          messages: say(id, 'customer', 'Not yet, that time doesn’t work for me.'),
        });
        waitForNewTime(id, booking.proposal, 1);
      },
      proposeTime: (id: string, slot: TimeSlot) => {
        const booking = read(id);
        if (booking?.hold?.status !== 'waiting') return;
        const { refused, attempt } = booking.hold;
        const hold: TimeHold = { status: 'proposed', refused, attempt };
        patch(id, {
          slot,
          hold,
          messages: say(id, 'customer', `Could you do ${formatSlot(slot)} instead?`),
        });
        later(() => workerAnswersTime(id, hold), DEMO_TIME_REPLY_MS);
      },
      /** BACKEND(messages): send this to the worker. */
      sendMessage: (id: string, text: string, image?: ChatImage) => {
        // The chat closes with the job.
        if (read(id)?.job.stage === 'completed') return;
        patch(id, { messages: say(id, 'customer', text, image) });
      },
    };
  }, [add, later, notify, onConfirmed, patch, read, remove]);
}

const lowerOffer = (amountPkr: number) => `I can do it for ${formatPkr(amountPkr)}.`;

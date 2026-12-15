import { useMemo } from 'react';

import { t, tDay } from '../i18n';
import type { ChatImage } from '../data/job';
import type { AppNotification } from '../data/notifications';
import {
  demoTimeReplies,
  findRequest,
  MAX_MISSED_REPLIES,
  NEW_TIME_LIMIT_MS,
  sampleRequestSessions,
  type BookingRequest,
  type RequestSession,
  type TimeHold,
} from '../data/requests';
import { formatSlot, type TimeSlot } from '../data/schedule';
import { formatPkr } from '../utils/format';
import { useRecords, useTimers } from './hooks';
import { createMessage } from './messages';

/**
 * BACKEND(price-reply, time-reply), demo only: the customer answers by itself after this
 * long. Replace the `later` calls below with the real customer events.
 */
const DEMO_PRICE_REPLY_MS = 2500;
const DEMO_TIME_REPLY_MS = 3500;
const DEMO_NEW_TIME_MS = 8000;
/** The demo customer answers the first offer with about this much of it. */
const DEMO_COUNTER_SHARE = 0.92;

export type NewNotification = Pick<
  AppNotification,
  'kind' | 'title' | 'lines' | 'action' | 'targetId'
>;

/** The time inside a sentence: "today, 4:00–5:00 PM". */
const inSentence = (slot: TimeSlot) => formatSlot(slot).replace(t('Today'), t('today'));

/**
 * From a new request to a confirmed booking:
 *
 *   new -> negotiating -> priceAgreed -> confirmed
 *
 * An urgent booking is confirmed on price agreement. A scheduled one also needs the
 * customer to approve the time, whether it is the one they asked for or another.
 *
 * When they answer "Not yet", they have to propose a new time before
 * `NEW_TIME_LIMIT_MS` runs out. The booking is confirmed once the worker accepts it.
 * Letting the time run out `MAX_MISSED_REPLIES` times ends the request. A confirmed
 * booking never ends by itself.
 */
export function useRequestFlow(notify: (notification: NewNotification) => void) {
  const { records, read, patch } = useRecords<RequestSession>(sampleRequestSessions);
  const later = useTimers();

  const actions = useMemo(() => {
    const say = (id: string, from: 'worker' | 'customer', text: string, image?: ChatImage) => [
      ...(read(id)?.messages ?? []),
      createMessage(from, text, { image }),
    ];

    const agree = (id: string, amountPkr: number, from: 'worker' | 'customer') =>
      patch(id, {
        status: findRequest(id)?.slot ? 'priceAgreed' : 'confirmed',
        agreedPricePkr: amountPkr,
        offer: null,
        messages: say(id, from, t('Agreed, {price} works.', { price: formatPkr(amountPkr) })),
      });

    /** The customer accepted the worker's price: send a time next, or go if it is urgent. */
    const notifyAboutPrice = (
      { id, slot, customerName, description }: BookingRequest,
      amountPkr: number,
    ) =>
      notify(
        slot
          ? {
              kind: 'priceAgreed',
              title: t('Price agreed: {price}', { price: formatPkr(amountPkr) }),
              lines: [
                { text: t('Now send a time to {customerName}.', { customerName }), strong: true },
                { text: `${customerName} ▪ ${description}` },
              ],
              action: t('Open chat'),
              targetId: id,
            }
          : {
              kind: 'bookingConfirmed',
              title: t('Urgent booking confirmed'),
              lines: [
                { text: t('Go as soon as you can.'), strong: true },
                { text: `${customerName} ▪ ${description}` },
              ],
              action: t('View booking'),
              targetId: id,
            },
      );

    const customerAnswersOffer = (id: string, isFirst: boolean) => {
      const session = read(id);
      const request = findRequest(id);
      if (!request || session?.status !== 'negotiating' || session.offer?.from !== 'worker') return;
      const { amountPkr } = session.offer;
      const counter = Math.floor((amountPkr * DEMO_COUNTER_SHARE) / 100) * 100;
      if (!isFirst || counter <= 0) {
        agree(id, amountPkr, 'customer');
        notifyAboutPrice(request, amountPkr);
        return;
      }
      patch(id, {
        offer: { from: 'customer', amountPkr: counter },
        messages: say(id, 'customer', t('Would {price} work?', { price: formatPkr(counter) })),
      });
      notify({
        kind: 'counteroffer',
        title: t('Customer sent a price counteroffer'),
        lines: [
          {
            text: t('{customerName} offered {price} (Your offer: {price2})', {
              customerName: request.customerName,
              price: formatPkr(counter),
              price2: formatPkr(amountPkr),
            }),
            strong: true,
          },
          { text: `${t(request.description)} ▪ ${request.location}` },
        ],
        action: t('Open chat'),
        targetId: id,
      });
    };

    const notifyAboutTime = (
      id: string,
      title: string,
      text: string,
      kind: 'schedulePending' | 'requestEnded' = 'schedulePending',
    ) => {
      const request = findRequest(id);
      if (!request) return;
      notify({
        kind,
        title,
        lines: [
          { text, strong: true },
          { text: `${request.customerName} ▪ ${t(request.description)}` },
        ],
        action: t('Open chat'),
        targetId: id,
      });
    };

    /** Gives the customer a fresh countdown to propose a time. */
    const waitForNewTime = (id: string, refused: TimeSlot, demoSlots: readonly TimeSlot[]) => {
      // BACKEND(time-reply): the server should own this deadline; the phone only shows it.
      const hold: TimeHold = {
        status: 'waiting',
        refused,
        deadline: Date.now() + NEW_TIME_LIMIT_MS,
      };
      patch(id, { hold });

      later(() => {
        if (read(id)?.hold !== hold) return;
        const missedReplies = (read(id)?.missedReplies ?? 0) + 1;
        if (missedReplies >= MAX_MISSED_REPLIES) {
          patch(id, { status: 'ended', hold: null, missedReplies });
          notifyAboutTime(
            id,
            t('Request ended'),
            t('The customer didn’t propose a time'),
            'requestEnded',
          );
          return;
        }
        patch(id, { hold: { status: 'expired', refused }, missedReplies });
        notifyAboutTime(
          id,
          t('Customer did not propose a new time'),
          missedReplies === MAX_MISSED_REPLIES - 1
            ? t('One more missed reply ends this request')
            : t('Request again or contact support'),
        );
      }, NEW_TIME_LIMIT_MS);

      const [slot] = demoSlots;
      if (!slot) return;
      later(() => {
        if (read(id)?.hold !== hold) return;
        patch(id, {
          slot,
          hold: { status: 'proposed', refused },
          messages: say(
            id,
            'customer',
            t('Could you do {slot} instead?', { slot: inSentence(slot) }),
          ),
        });
        notifyAboutTime(id, t('Customer proposed a new time'), formatSlot(slot));
      }, DEMO_NEW_TIME_MS);
    };

    const customerAnswersTime = (id: string, proposal: TimeSlot) => {
      const session = read(id);
      const request = findRequest(id);
      // A newer proposal replaces this one.
      if (!request || session?.status !== 'priceAgreed' || session.proposal !== proposal) return;

      const demo = demoTimeReplies[id];
      const ownTime = session.slot !== null && formatSlot(proposal) === formatSlot(session.slot);
      const demoSlots = demo?.notYet[session.notYetCount];
      if (demoSlots && !(ownTime && demo.approvesOwnTime)) {
        patch(id, {
          proposal: null,
          notYetCount: session.notYetCount + 1,
          messages: say(id, 'customer', t('Not yet, that time doesn’t work for me.')),
        });
        notifyAboutTime(
          id,
          t('Customer said “Not yet” to your time'),
          t('They have to propose a new time now'),
        );
        waitForNewTime(id, proposal, demoSlots);
        return;
      }

      const when =
        proposal.day === 'Today' ? t('today') : t('on {day}', { day: tDay(proposal.day) });
      patch(id, {
        status: 'confirmed',
        slot: proposal,
        proposal: null,
        messages: say(id, 'customer', t('That works for me, see you {when}!', { when })),
      });
      notify({
        kind: 'scheduleAccepted',
        title: t('Customer accepted the proposed schedule'),
        lines: [
          { text: t('Booking scheduled for {slot}', { slot: formatSlot(proposal) }), strong: true },
          {
            text: t('{category} ▪ Booking #{jobNumber}', {
              category: t(request.category),
              jobNumber: request.jobNumber,
            }),
          },
        ],
        action: t('View booking'),
        targetId: id,
      });
    };

    return {
      declineRequest: (id: string) => {
        // BACKEND(decline): tell the customer, so they can choose another worker.
        if (read(id)?.status === 'new') patch(id, { status: 'declined' });
      },
      /** Opens the negotiation. Nothing is agreed or confirmed yet. */
      showInterest: (id: string) => {
        const request = findRequest(id);
        if (!request || read(id)?.status !== 'new') return;
        patch(id, {
          status: 'negotiating',
          messages: say(id, 'customer', t(request.firstMessage)),
        });
      },
      sendOffer: (id: string, amountPkr: number) => {
        const session = read(id);
        if (session?.status !== 'negotiating' || session.offer?.from === 'worker') return;
        const isFirst = session.offer === null;
        patch(id, {
          offer: { from: 'worker', amountPkr },
          messages: say(
            id,
            'worker',
            isFirst
              ? t('Assalam o Alaikum! I can do the work. My offer is {price}.', {
                  price: formatPkr(amountPkr),
                })
              : t('I can do it for {price}.', { price: formatPkr(amountPkr) }),
          ),
        });
        later(() => customerAnswersOffer(id, isFirst), DEMO_PRICE_REPLY_MS);
      },
      acceptOffer: (id: string) => {
        const session = read(id);
        if (session?.status !== 'negotiating' || session.offer?.from !== 'customer') return;
        agree(id, session.offer.amountPkr, 'worker');
      },
      // BACKEND(request-withdrawn): the customer can also end it, by cancelling or choosing someone else.
      endNegotiation: (id: string) => {
        if (read(id)?.status !== 'negotiating') return;
        patch(id, {
          status: 'ended',
          offer: null,
          messages: say(id, 'worker', t('Sorry, we can’t agree on a price.')),
        });
      },
      /** Sends a time to the customer. It is not confirmed until they accept it. */
      proposeTime: (id: string, slot: TimeSlot) => {
        const session = read(id);
        if (session?.status !== 'priceAgreed') return;
        // After "Not yet" the customer has to propose first, unless their time ran out.
        if (session.hold && session.hold.status !== 'expired') return;
        const proposal = { ...slot };
        patch(id, {
          proposal,
          hold: null,
          messages: say(
            id,
            'worker',
            t('Would {slot} work for you?', { slot: inSentence(proposal) }),
          ),
        });
        later(() => customerAnswersTime(id, proposal), DEMO_TIME_REPLY_MS);
      },
      /** The customer asked for this time, so accepting it confirms the booking. */
      acceptNewTime: (id: string) => {
        const session = read(id);
        if (session?.hold?.status !== 'proposed' || !session.slot) return;
        patch(id, {
          status: 'confirmed',
          hold: null,
          messages: say(
            id,
            'worker',
            t('{slot} works for me. See you then.', { slot: formatSlot(session.slot) }),
          ),
        });
      },
      askForAnotherTime: (id: string) => {
        const session = read(id);
        if (session?.hold?.status !== 'proposed') return;
        const asked = session.slot && formatSlot(session.slot);
        const demoSlots = demoTimeReplies[id]?.notYet[session.notYetCount - 1] ?? [];
        const answered = demoSlots.findIndex((slot) => formatSlot(slot) === asked);
        patch(id, {
          messages: say(id, 'worker', t('I’m not free then. Please suggest another time.')),
        });
        waitForNewTime(id, session.hold.refused, demoSlots.slice(answered + 1));
      },
      /** BACKEND(messages): send this to the customer. */
      sendRequestMessage: (id: string, text: string, image?: ChatImage) =>
        patch(id, { messages: say(id, 'worker', text, image) }),
    };
  }, [later, notify, patch, read]);

  return { requestSessions: records, requestActions: actions };
}

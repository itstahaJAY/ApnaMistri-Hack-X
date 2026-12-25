/**
 * The rules of a booking, shared by both apps. The server owns the booking; an app only
 * asks for a step, and a step that is not allowed right now is refused.
 *
 *   new -> negotiating -> priceAgreed -> confirmed      (or declined / ended)
 *
 * An urgent booking has no time to agree on: it is confirmed with the price. Once confirmed, the job:
 *
 *   confirmed -> departed -> arrived -> inProgress -> completionRequested -> completed
 */
import { randomUUID } from 'node:crypto';

import { Refused } from './errors.mjs';

/** How long the customer has to propose a new time after "Not yet". Same as in both apps. */
export const NEW_TIME_LIMIT_MS = 2 * 60 * 1000;
export const MAX_MISSED_REPLIES = 3;
/** A request nobody answers ends after this long. */
export const ANSWER_LIMIT_MS = { scheduled: 24 * 60 * 60 * 1000, urgent: 30 * 60 * 1000 };
const MAX_EVENTS = 500;

const invalid = (message) => new Refused(message, 400);
const need = (allowed, message) => {
  if (!allowed) throw new Refused(message);
};

const text = (value, name, max = 2000) => {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw invalid(`${name} is missing or too long`);
  }
  return value;
};
const amount = (value) => {
  if (!Number.isInteger(value) || value <= 0 || value > 10_000_000) throw invalid('Invalid price');
  return value;
};
const slot = (value) => {
  const { day, from, to } = value ?? {};
  return { day: text(day, 'Day', 40), from: text(from, 'From', 20), to: text(to, 'To', 20) };
};
const sameSlot = (a, b) => a?.day === b?.day && a?.from === b?.from && a?.to === b?.to;

export const emptyStore = () => ({
  /** Changes when the data is reset, so the apps know they have to start over. */
  epoch: randomUUID(),
  version: 0,
  seq: 0,
  jobNumber: 5000,
  bookings: [],
  /** Support queries, see support.mjs. */
  support: [],
  supportNumber: 1000,
  events: [],
});

/** Something the other side has to hear about. `booking` can also be a support query. */
export function record(store, booking, by, type, data = {}, now = Date.now()) {
  store.version += 1;
  store.seq += 1;
  store.events.push({ seq: store.seq, bookingId: booking.id, by, type, data, at: now });
  if (store.events.length > MAX_EVENTS) store.events.splice(0, store.events.length - MAX_EVENTS);
}

function say(booking, from, body, extra = {}) {
  booking.messages.push({
    id: `live-${randomUUID()}`,
    from,
    text: body,
    sentAt: Date.now(),
    /** Stage of the job when it was sent, or null before the booking was confirmed. */
    stage: booking.status === 'confirmed' ? booking.job.stage : null,
    ...extra,
  });
}

/** `customer` is the account that is logged in, `worker` the one they chose. */
export function createBooking(store, input, customer, worker) {
  const id = text(input?.id, 'ID', 80);
  // Sending the same request again, after a lost answer, does not book twice.
  const existing = store.bookings.find((booking) => booking.id === id);
  if (existing) {
    if (existing.customerId !== customer.id) throw invalid('This ID is taken');
    return existing;
  }

  const { type } = input;
  if (type !== 'scheduled' && type !== 'urgent') throw invalid('Unknown type of booking');
  store.jobNumber += 1;
  const wanted = slot(input.slot);
  const booking = {
    id,
    type,
    jobNumber: `AM-${store.jobNumber}`,
    createdAt: Date.now(),
    customerId: customer.id,
    customerName: customer.name,
    workerId: worker.id,
    category: text(input.category, 'Category', 60),
    location: text(input.location, 'Location', 300),
    description: text(input.description, 'Description'),
    estimatePkr: worker.offerPkr,
    /** Kept for the customer app, to go back to the results. The server does not read it. */
    search: input.search ?? null,
    requestedSlot: wanted,

    status: 'new',
    offer: null,
    agreedPricePkr: null,
    /** The time the customer wants now. */
    slot: wanted,
    /** The worker's time, waiting for the customer. */
    proposal: null,
    hold: null,
    notYetCount: 0,
    missedReplies: 0,
    messages: [],
    job: {
      stage: 'confirmed',
      departedAt: null,
      startRequested: false,
      startedAt: null,
      finishedAt: null,
      completedAt: null,
      rating: null,
    },
    removedByCustomer: false,
  };
  store.bookings.unshift(booking);
  record(store, booking, 'customer', 'requested');
  return booking;
}

const waitForNewTime = (booking, refused, attempt) => {
  booking.hold = {
    status: 'waiting',
    refused,
    attempt,
    deadline: Date.now() + NEW_TIME_LIMIT_MS,
  };
};

const agree = (booking, by, body) => {
  booking.agreedPricePkr = booking.offer.amountPkr;
  booking.offer = null;
  booking.status = booking.type === 'urgent' ? 'confirmed' : 'priceAgreed';
  say(booking, by, body);
};

/** Steps either side can take. */
const shared = {
  offer(booking, by, input) {
    const other = by === 'worker' ? 'customer' : 'worker';
    // The worker names the first price; after that the two take turns.
    const turn = booking.offer ? booking.offer.from === other : by === 'worker';
    need(booking.status === 'negotiating' && turn, 'It is not your turn to send a price');
    const previousPkr = booking.offer?.amountPkr ?? null;
    booking.offer = { from: by, amountPkr: amount(input.amountPkr) };
    say(booking, by, text(input.text, 'Text'));
    return { amountPkr: booking.offer.amountPkr, previousPkr };
  },
  acceptOffer(booking, by, input) {
    const { offer } = booking;
    need(booking.status === 'negotiating' && offer && offer.from !== by, 'No price to accept');
    agree(booking, by, text(input.text, 'Text'));
    return { amountPkr: booking.agreedPricePkr };
  },
  endNegotiation(booking, by, input) {
    need(booking.status === 'negotiating', 'The negotiation is over');
    say(booking, by, text(input.text, 'Text'));
    booking.status = 'ended';
    booking.offer = null;
  },
  message(booking, by, input) {
    const open = ['negotiating', 'priceAgreed', 'confirmed'].includes(booking.status);
    need(open && booking.job.stage !== 'completed', 'This chat is closed');
    const body = input.image ? (input.text ?? '') : text(input.text, 'Message');
    say(booking, by, body, input.image ? { image: input.image } : {});
    return { text: body, photo: Boolean(input.image) };
  },
};

const worker = {
  ...shared,
  interested(booking) {
    need(booking.status === 'new', 'This request was already answered');
    booking.status = 'negotiating';
    // The chat opens with what the customer asked for.
    say(booking, 'customer', booking.description);
  },
  decline(booking) {
    need(booking.status === 'new', 'This request was already answered');
    booking.status = 'declined';
  },
  proposeTime(booking, by, input) {
    need(booking.status === 'priceAgreed', 'Agree on a price first');
    need(!booking.hold || booking.hold.status === 'expired', 'The customer has to propose a time');
    const next = slot(input.slot);
    need(!sameSlot(booking.proposal, next), 'This time was already sent');
    booking.proposal = next;
    booking.hold = null;
    say(booking, by, text(input.text, 'Text'));
    return { slot: next };
  },
  acceptNewTime(booking, by, input) {
    need(booking.status === 'priceAgreed' && booking.hold?.status === 'proposed', 'No new time');
    say(booking, by, text(input.text, 'Text'));
    booking.hold = null;
    booking.status = 'confirmed';
    return { slot: booking.slot };
  },
  askForAnotherTime(booking, by, input) {
    need(booking.status === 'priceAgreed' && booking.hold?.status === 'proposed', 'No new time');
    say(booking, by, text(input.text, 'Text'));
    waitForNewTime(booking, booking.hold.refused, booking.hold.attempt + 1);
  },
  depart(booking, by, input) {
    need(booking.status === 'confirmed' && booking.job.stage === 'confirmed', 'Already on the way');
    booking.job.stage = 'departed';
    booking.job.departedAt = Date.now();
    say(booking, by, text(input.text, 'Text'), input.note ? { note: input.note } : {});
  },
  arrive(booking, by, input) {
    need(booking.job.stage === 'departed', 'Not on the way');
    booking.job.stage = 'arrived';
    say(booking, by, text(input.text, 'Text'));
  },
  requestStart(booking) {
    need(booking.job.stage === 'arrived' && !booking.job.startRequested, 'Cannot ask to start now');
    booking.job.startRequested = true;
  },
  requestCompletion(booking, by, input) {
    need(booking.job.stage === 'inProgress', 'The job is not running');
    booking.job.stage = 'completionRequested';
    booking.job.finishedAt = Date.now();
    say(booking, by, text(input.text, 'Text'));
  },
};

const customer = {
  ...shared,
  acceptTime(booking, by, input) {
    need(booking.status === 'priceAgreed' && booking.proposal, 'No time to accept');
    // The worker may have changed the time while the customer was looking at the old one.
    need(sameSlot(booking.proposal, input.slot), 'The worker changed the time');
    say(booking, by, text(input.text, 'Text'));
    booking.slot = booking.proposal;
    booking.proposal = null;
    booking.status = 'confirmed';
    return { slot: booking.slot };
  },
  refuseTime(booking, by, input) {
    need(booking.status === 'priceAgreed' && booking.proposal, 'No time to answer');
    need(sameSlot(booking.proposal, input.slot), 'The worker changed the time');
    say(booking, by, text(input.text, 'Text'));
    const refused = booking.proposal;
    booking.proposal = null;
    booking.notYetCount += 1;
    waitForNewTime(booking, refused, 1);
  },
  proposeTime(booking, by, input) {
    need(booking.status === 'priceAgreed' && booking.hold?.status === 'waiting', 'Time is up');
    const { refused, attempt } = booking.hold;
    booking.slot = slot(input.slot);
    booking.hold = { status: 'proposed', refused, attempt };
    say(booking, by, text(input.text, 'Text'));
    return { slot: booking.slot };
  },
  confirmStart(booking, by, input) {
    need(booking.job.stage === 'arrived' && booking.job.startRequested, 'No start to confirm');
    booking.job.stage = 'inProgress';
    booking.job.startRequested = false;
    booking.job.startedAt = Date.now();
    say(booking, 'system', text(input.text, 'Text'));
  },
  refuseStart(booking, by, input) {
    need(booking.job.stage === 'arrived' && booking.job.startRequested, 'No start to answer');
    booking.job.startRequested = false;
    say(booking, by, text(input.text, 'Text'));
  },
  confirmCompletion(booking, by, input) {
    need(booking.job.stage === 'completionRequested', 'The work is not marked done');
    booking.job.stage = 'completed';
    booking.job.completedAt = Date.now();
    say(booking, 'system', text(input.text, 'Text'));
  },
  rate(booking, by, input) {
    need(booking.job.stage === 'completed' && booking.job.rating === null, 'Cannot rate now');
    const { rating } = input;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw invalid('Invalid rating');
    booking.job.rating = rating;
    return { rating };
  },
  /** Takes a request that did not work out off the customer's list. */
  remove(booking) {
    need(['declined', 'ended'].includes(booking.status), 'This booking is still open');
    booking.removedByCustomer = true;
  },
};

const steps = { worker, customer };

export function takeStep(store, id, role, input) {
  const booking = store.bookings.find((item) => item.id === id);
  if (!booking) throw new Refused('Booking not found', 404);
  const actions = steps[role];
  const type = input?.type;
  if (!actions || !Object.hasOwn(actions, type)) throw invalid('Unknown step');
  // Work on a copy, so a refused step leaves nothing half done.
  const draft = structuredClone(booking);
  const data = actions[type](draft, role, input);
  Object.assign(booking, draft);
  record(store, booking, role, type, data);
  return booking;
}

/** Ends the countdowns that ran out, and the requests nobody answered. True when something changed. */
export function endCountdowns(store, now = Date.now()) {
  let changed = false;
  for (const booking of store.bookings) {
    if (booking.status === 'new' && now - booking.createdAt > ANSWER_LIMIT_MS[booking.type]) {
      changed = true;
      booking.status = 'ended';
      record(store, booking, 'system', 'expired', {}, now);
      continue;
    }
    const { hold } = booking;
    if (booking.status !== 'priceAgreed' || hold?.status !== 'waiting' || hold.deadline > now) {
      continue;
    }
    changed = true;
    booking.missedReplies += 1;
    if (booking.missedReplies >= MAX_MISSED_REPLIES) {
      booking.status = 'ended';
      booking.hold = null;
      record(store, booking, 'system', 'timeEnded', {}, now);
    } else {
      booking.hold = { status: 'expired', refused: hold.refused, attempt: hold.attempt };
      record(store, booking, 'system', 'timeMissed', { missed: booking.missedReplies }, now);
    }
  }
  return changed;
}

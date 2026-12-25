import { call } from '../services/api';
import type { ServerWorker } from '../services/workers';

/** A photo takes longer to send. */
const PHOTO_TIMEOUT_MS = 30_000;

export type Role = 'customer' | 'worker';
export type LiveSlot = { day: string; from: string; to: string };

/** A chat message as the server keeps it. */
export type LiveMessage = {
  id: string;
  from: 'worker' | 'customer' | 'admin' | 'system';
  text: string;
  note?: string;
  image?: { path: string; width: number; height: number };
  sentAt: number;
  /** Stage of the job when it was sent, or null before the booking was confirmed. */
  stage: LiveJobStage | null;
  /** The first message of Admin. Each app writes it in its own language. */
  greeting?: boolean;
};

export type LiveJobStage =
  'confirmed' | 'departed' | 'arrived' | 'inProgress' | 'completionRequested' | 'completed';

/** A support query as the server keeps it. */
export type LiveQuery = {
  id: string;
  referenceId: string;
  category: string;
  details: string;
  status: 'submitted' | 'accepted';
  submittedAt: number;
  messages: LiveMessage[];
};

/** A booking as the server keeps it. The rules are in Server/bookings.mjs. */
export type LiveBooking = {
  id: string;
  type: 'scheduled' | 'urgent';
  jobNumber: string;
  createdAt: number;
  customerName: string;
  workerId: string;
  worker: ServerWorker;
  category: string;
  location: string;
  description: string;
  estimatePkr: number;
  search: unknown;
  requestedSlot: LiveSlot;
  status: 'new' | 'negotiating' | 'priceAgreed' | 'confirmed' | 'declined' | 'ended';
  offer: { from: Role; amountPkr: number } | null;
  agreedPricePkr: number | null;
  slot: LiveSlot;
  proposal: LiveSlot | null;
  hold:
    | ({ refused: LiveSlot; attempt: number } & (
        { status: 'waiting'; deadline: number } | { status: 'proposed' } | { status: 'expired' }
      ))
    | null;
  notYetCount: number;
  missedReplies: number;
  messages: LiveMessage[];
  job: {
    stage: LiveJobStage;
    departedAt: number | null;
    startRequested: boolean;
    startedAt: number | null;
    finishedAt: number | null;
    completedAt: number | null;
    rating: number | null;
  };
};

/** Something one side did. The other side turns it into a notification. */
export type LiveEvent = {
  seq: number;
  /** The booking or support query. */
  bookingId: string;
  by: Role | 'admin' | 'system';
  at: number;
  type: string;
  data: {
    amountPkr?: number;
    previousPkr?: number | null;
    slot?: LiveSlot;
    text?: string;
    photo?: boolean;
    rating?: number;
    missed?: number;
  };
};

export type Snapshot = {
  epoch: string;
  version: number;
  /** The clock of the server. The clock of the phone can be off. */
  now: number;
  bookings: LiveBooking[];
  support: LiveQuery[];
  events: LiveEvent[];
};

export type LivePhoto = { base64: string; width: number; height: number };

/** Every booking and support query of this account, or null when nothing changed since `seen`. */
export async function loadState(seen: { epoch: string; version: number } | null) {
  const since = seen ? `?epoch=${seen.epoch}&version=${seen.version}` : '';
  const { status, data } = await call<Snapshot | { unchanged: true }>(`/state${since}`);
  if (status !== 200) throw new Error(`The server answered ${status}`);
  return 'unchanged' in data ? null : data;
}

/** Saves something and returns how things are now, also when the step was no longer possible. */
async function change(path: string, body: unknown, timeout?: number) {
  const { status, data } = await call<Snapshot & { state?: Snapshot; error?: string }>(path, {
    body,
    timeout,
  });
  if (status === 200) return data;
  if (status === 409 && data.state) return data.state;
  throw new ServerRefused(data.error ?? `The server answered ${status}`);
}

export const sendBooking = (booking: object) => change('/bookings', booking);

/** The server was reached, but said no. */
export class ServerRefused extends Error {}

export const sendQuery = (query: { id: string; category: string; details: string }) =>
  change('/support', query);

export const sendSupportMessage = (id: string, message: { text: string; image?: LivePhoto }) =>
  change(
    `/support/${encodeURIComponent(id)}/messages`,
    message,
    message.image ? PHOTO_TIMEOUT_MS : undefined,
  );

export type LiveStep = {
  type: string;
  /** What this side says in the chat, in the language of this phone. */
  text?: string;
  note?: string;
  amountPkr?: number;
  slot?: LiveSlot;
  rating?: number;
  image?: LivePhoto;
};

export const sendStep = (id: string, step: LiveStep) =>
  change(
    `/bookings/${encodeURIComponent(id)}/steps`,
    step,
    step.image ? PHOTO_TIMEOUT_MS : undefined,
  );

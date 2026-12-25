import Constants from 'expo-constants';

/** The port in Server/server.mjs. */
const PORT = 4000;
const TIMEOUT_MS = 6000;
/** A photo takes longer to send. */
const PHOTO_TIMEOUT_MS = 30_000;

export type Role = 'customer' | 'worker';
export type LiveSlot = { day: string; from: string; to: string };

/** A chat message as the server keeps it. */
export type LiveMessage = {
  id: string;
  from: 'worker' | 'customer' | 'system';
  text: string;
  note?: string;
  image?: { path: string; width: number; height: number };
  sentAt: number;
  /** Stage of the job when it was sent, or null before the booking was confirmed. */
  stage: LiveJobStage | null;
};

export type LiveJobStage =
  'confirmed' | 'departed' | 'arrived' | 'inProgress' | 'completionRequested' | 'completed';

/** A scheduled booking as the server keeps it. The rules are in Server/bookings.mjs. */
export type LiveBooking = {
  id: string;
  jobNumber: string;
  createdAt: number;
  customerName: string;
  workerId: string;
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
  bookingId: string;
  by: Role | 'system';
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
  events: LiveEvent[];
};

export type LivePhoto = { base64: string; width: number; height: number };

/**
 * The server runs on the computer that also runs Expo, so the phone already knows its address.
 * Set EXPO_PUBLIC_SERVER_URL when it runs somewhere else.
 */
function serverUrl() {
  const set = process.env.EXPO_PUBLIC_SERVER_URL;
  if (set) return set.replace(/\/+$/, '');
  const computer = Constants.expoConfig?.hostUri?.split(':')[0];
  return computer ? `http://${computer}:${PORT}` : null;
}

export const photoUrl = (path: string) => `${serverUrl()}${path}`;

async function call<T>(path: string, timeout: number, body?: unknown) {
  const url = serverUrl();
  if (!url) throw new Error('The address of the server is not known');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url + path, {
      signal: controller.signal,
      ...(body !== undefined && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    });
    return { status: response.status, data: (await response.json()) as T };
  } finally {
    clearTimeout(timer);
  }
}

/** Everything the server knows, or null when nothing changed since `seen`. */
export async function loadState(role: Role, seen: { epoch: string; version: number } | null) {
  const since = seen ? `&epoch=${seen.epoch}&version=${seen.version}` : '';
  const { status, data } = await call<Snapshot | { unchanged: true }>(
    `/state?role=${role}${since}`,
    TIMEOUT_MS,
  );
  if (status !== 200) throw new Error(`The server answered ${status}`);
  return 'unchanged' in data ? null : data;
}

/** Saves something and returns how things are now, also when the step was no longer possible. */
async function change(path: string, body: unknown, timeout = TIMEOUT_MS) {
  const { status, data } = await call<Snapshot & { state?: Snapshot; error?: string }>(
    path,
    timeout,
    body,
  );
  if (status === 200) return data;
  if (status === 409 && data.state) return data.state;
  throw new Error(data.error ?? `The server answered ${status}`);
}

export const sendBooking = (booking: object) => change('/bookings?role=customer', booking);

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

export const sendStep = (role: Role, id: string, step: LiveStep) =>
  change(
    `/bookings/${encodeURIComponent(id)}/steps?role=${role}`,
    step,
    step.image ? PHOTO_TIMEOUT_MS : TIMEOUT_MS,
  );

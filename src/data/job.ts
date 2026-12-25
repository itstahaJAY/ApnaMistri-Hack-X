/** Stages of a confirmed job, in order. */
export const JOB_STAGES = [
  'confirmed',
  'departed',
  'arrived',
  'inProgress',
  'completionRequested',
  'completed',
] as const;

export type JobStage = (typeof JOB_STAGES)[number];

export const stageIndex = (stage: JobStage) => JOB_STAGES.indexOf(stage);

/** A photo in a chat. The size is needed to show it in its own shape. */
export type ChatImage = {
  uri: string;
  width: number;
  height: number;
  /** The photo itself, while it still has to be sent. */
  base64?: string;
};

export type ChatMessage = {
  id: string;
  /** `admin` writes in support chats only. `system` is a note from the app, e.g. "Job started". */
  from: 'worker' | 'customer' | 'admin' | 'system';
  /** Empty when the message is a photo. */
  text: string;
  image?: ChatImage;
  /** Smaller second line. */
  note?: string;
  /** Timestamp, to put the latest chat first. */
  sentAt: number;
  time: string;
};

/**
 * A confirmed job:
 *
 *   confirmed -> departed -> arrived -> inProgress -> completionRequested -> completed
 *
 * The worker departs, arrives and marks the work done. The customer confirms the start and the end.
 * All times are timestamps, or null before they happen.
 */
export type Job = {
  stage: JobStage;
  departedAt: number | null;
  /** The worker asked to start, and the customer has not answered yet. */
  startRequested: boolean;
  startedAt: number | null;
  /** The worker marked the work done, which stops the timer. */
  finishedAt: number | null;
  /** Stars from 1 to 5, or null until the customer rates the worker. */
  rating: number | null;
};

export const newJob = (): Job => ({
  stage: 'confirmed',
  departedAt: null,
  startRequested: false,
  startedAt: null,
  finishedAt: null,
  rating: null,
});

/** Seconds the job has taken, up to `now` while it is still running. */
export const jobSeconds = ({ startedAt, finishedAt }: Job, now = 0) =>
  startedAt === null ? 0 : Math.max(0, Math.floor(((finishedAt ?? now) - startedAt) / 1000));

/** BACKEND(live-location), demo only: the sample trip to the customer takes this long. */
export const DEMO_TRIP_MS = 25_000;

/** Stages of a confirmed job, in order. Each one is a state of the job chat. */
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
  from: 'worker' | 'customer' | 'admin';
  /** Empty when the message is a photo. */
  text: string;
  image?: ChatImage;
  /** Smaller second line. */
  note?: string;
  time: string;
  /** Timestamp, for messages sent in the app. */
  sentAt?: number;
  /** Stage the job was in when the message was sent; keeps the timeline in order. */
  stage?: JobStage;
};

export type JobSession = {
  stage: JobStage;
  /** The worker asked to start and the customer has not answered yet. */
  startRequested: boolean;
  /** Timestamp the worker left at, or null before that. */
  departedAt: number | null;
  startedAt: string;
  startedDay: string;
  /** Seconds counted before `runningSince`. */
  elapsed: number;
  /** Timestamp the timer is running from, or null while it is stopped. */
  runningSince: number | null;
  completedAt: string;
  sent: ChatMessage[];
};

/** Before the server has told how the job stands. */
export const NEW_JOB: JobSession = {
  stage: 'confirmed',
  startRequested: false,
  departedAt: null,
  startedAt: '',
  startedDay: '',
  elapsed: 0,
  runningSince: null,
  completedAt: '',
  sent: [],
};

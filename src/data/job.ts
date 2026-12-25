import { t } from '../i18n';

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

export const isJobStage = (value: unknown): value is JobStage =>
  JOB_STAGES.includes(value as JobStage);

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

/** A job at `stage`, with the sample times from the design. */
export const sampleSession = (stage: JobStage): JobSession => ({
  stage,
  startRequested: false,
  departedAt: null,
  startedAt: '2:04 PM',
  startedDay: 'Monday',
  elapsed: 14 * 60 + 32,
  runningSince: null,
  completedAt: '2:18 PM',
  sent: [],
});

const aliKhanMessages: ChatMessage[] = [
  {
    id: 'm1',
    from: 'customer',
    text: 'Can you fix the leaking kitchen tap and under-sink pipe today?',
    time: '4:02 PM',
  },
  { id: 'm2', from: 'worker', text: 'I can do it for PKR 2,600.', time: '4:04 PM' },
  { id: 'm3', from: 'customer', text: 'Would PKR 2,500 work?', time: '4:05 PM' },
  { id: 'm4', from: 'worker', text: 'Agreed, PKR 2,500 works.', time: '4:07 PM' },
  {
    id: 'm5',
    from: 'worker',
    text: 'Would Monday, 2:00–6:00 PM work for you?',
    time: '4:08 PM',
  },
  {
    id: 'm6',
    from: 'customer',
    text: 'That works for me, see you on Monday!',
    time: '4:10 PM',
  },
];

/** BACKEND(messages): sample conversations by booking id. */
const sampleMessages: Record<string, ChatMessage[]> = {
  'ali-khan': aliKhanMessages,
  'am-4812': aliKhanMessages,
  'zainab-bibi': [
    {
      id: 'z1',
      from: 'customer',
      text: 'Are you bringing the spare pipes with you?',
      time: '4:30 PM',
    },
  ],
};

export const sampleConversation = (bookingId: string) =>
  (sampleMessages[bookingId] ?? []).map((message) => ({ ...message, text: t(message.text) }));

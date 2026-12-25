import type { ImageSourcePropType } from 'react-native';

import { t } from '../i18n';
import type { TimeSlot } from '../utils/bookingTimes';

export type Worker = {
  id: string;
  name: string;
  avatar: ImageSourcePropType;
  /** Where the worker works, e.g. "Raiwind, Lahore". */
  area: string;
  /** Null until a customer has rated a job. */
  rating: number | null;
  jobs: number;
  yearsExperience: number;
  /** The usual price. The worker names their own once they are interested. */
  offerPkr: number;
  /** Ready for urgent jobs. */
  online: boolean;
  /** Working hours by weekday, e.g. "Monday". */
  availability: Record<string, { working: boolean; from: string; to: string }>;
  /** Times that are booked already. */
  busy: TimeSlot[];
};

/** A worker found by service. */
export type NearbyWorker = {
  worker: Worker;
  /** The next hours the worker is free. */
  free: TimeSlot;
};

export const firstName = (worker: Worker) => worker.name.split(' ')[0];

/** "4.9", or "New" for a worker nobody has rated. */
export const ratingOf = ({ rating }: Worker) => rating?.toFixed(1) ?? t('New');

export const ratingText = (worker: Worker) =>
  t('{rating} ({jobs} jobs)', { rating: ratingOf(worker), jobs: worker.jobs });

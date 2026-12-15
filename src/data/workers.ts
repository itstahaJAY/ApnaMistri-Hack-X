import type { ImageSourcePropType } from 'react-native';

import { t } from '../i18n';
import type { TimeSlot } from '../utils/bookingTimes';

export type Worker = {
  id: string;
  name: string;
  avatar: ImageSourcePropType;
  rating: number;
  jobs: number;
  yearsExperience: number;
  /** Opening offer for an urgent job, and the estimate of a scheduled one. */
  offerPkr: number;
};

/** A worker found by service, as the server sends it. */
export type NearbyWorker = {
  worker: Worker;
  /** Where the worker is based, e.g. "Raiwind, Lahore". */
  area: string;
  distanceKm: number;
  /** The next hours the worker is free. */
  free: TimeSlot;
};

/** BACKEND(sample-data): replace with the workers the server finds for a search. */
export const sampleWorkers: Worker[] = [
  {
    id: 'usman-ahmed',
    name: 'Usman Ahmed',
    avatar: require('../../assets/customer/usman-ahmed.png'),
    rating: 4.9,
    jobs: 856,
    yearsExperience: 8,
    offerPkr: 2500,
  },
  {
    id: 'tariq-mahmood',
    name: 'Tariq Mahmood',
    avatar: require('../../assets/customer/tariq-mahmood.png'),
    rating: 4.8,
    jobs: 418,
    yearsExperience: 6,
    offerPkr: 2200,
  },
  {
    id: 'bilal-hussain',
    name: 'Bilal Hussain',
    avatar: require('../../assets/customer/bilal-hussain.png'),
    rating: 4.7,
    jobs: 198,
    yearsExperience: 5,
    offerPkr: 2800,
  },
];

export const firstName = (worker: Worker) => worker.name.split(' ')[0];

export const ratingText = (worker: Worker) =>
  t('{rating} ({jobs} jobs)', { rating: worker.rating.toFixed(1), jobs: worker.jobs });

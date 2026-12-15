import type { Category } from '../../../data/categories';
import { sampleWorkers, type NearbyWorker, type Worker } from '../../../data/workers';
import { bookableDays, formatDay, toMinutes } from '../../../utils/bookingTimes';
import type { WorkersApi } from '../types';

/**
 * BACKEND(nearby-workers), demo only: plays the server with fixed distances. Nothing outside this
 * folder knows about it, so replacing it only means changing `../index.ts`.
 */
const REPLY_MS = 700;

type SampleRecord = {
  worker: Worker;
  /** Without it the worker is found in every category, like in the booking flow. */
  categories?: Category[];
  area: string;
  distanceKm: number;
  from: string;
  to: string;
};

const [usman, tariq, bilal] = sampleWorkers;

const rashid: Worker = {
  id: 'rashid-ali',
  name: 'Rashid Ali',
  avatar: require('../../../../assets/customer/rashid-ali.png'),
  rating: 4.7,
  jobs: 158,
  yearsExperience: 4,
  offerPkr: 2400,
};

const asif: Worker = {
  id: 'asif-khan',
  name: 'Asif Khan',
  avatar: require('../../../../assets/customer/asif-khan.png'),
  rating: 4.6,
  jobs: 142,
  yearsExperience: 4,
  offerPkr: 2100,
};

const records: SampleRecord[] = [
  {
    worker: usman,
    area: 'Raiwind, Lahore',
    distanceKm: 19.5,
    from: '4:00 PM',
    to: '6:00 PM',
  },
  {
    worker: tariq,
    area: 'Bahria Town, Lahore',
    distanceKm: 16.2,
    from: '5:00 PM',
    to: '7:00 PM',
  },
  {
    worker: bilal,
    area: 'Johar Town, Lahore',
    distanceKm: 11.8,
    from: '4:30 PM',
    to: '6:30 PM',
  },
  {
    worker: rashid,
    categories: ['Plumber', 'Electrician', 'AC Technician'],
    area: 'Model Town, Lahore',
    distanceKm: 8.4,
    from: '5:00 PM',
    to: '6:00 PM',
  },
  {
    worker: asif,
    categories: ['Plumber', 'Carpenter', 'Painter'],
    area: 'DHA Phase 5, Lahore',
    distanceKm: 1.2,
    from: '3:00 PM',
    to: '6:00 PM',
  },
];

/** Today while the window is still ahead, otherwise tomorrow. */
function nextDay(from: string) {
  const now = new Date();
  const [today, tomorrow] = bookableDays(now);
  const ahead = toMinutes(from) > now.getHours() * 60 + now.getMinutes();
  return formatDay(ahead ? today : tomorrow);
}

export const mockWorkersApi: WorkersApi = {
  async findNearby({ category }) {
    await new Promise<void>((resolve) => setTimeout(resolve, REPLY_MS));
    return records
      .filter(({ categories }) => !categories || categories.includes(category))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .map(({ worker, area, distanceKm, from, to }): NearbyWorker => ({
        worker,
        area,
        distanceKm,
        free: { day: nextDay(from), from, to },
      }));
  },
};

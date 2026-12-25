import type { Category } from '../data/categories';
import type { NearbyWorker } from '../data/workers';
import { nextFree } from '../utils/bookingTimes';
import { useWorkers } from './useWorkers';

export type NearbyResult =
  { status: 'loading' } | { status: 'failed' } | { status: 'found'; workers: NearbyWorker[] };

/**
 * Workers of a category with the next hours they are free. Null while no category is chosen.
 * BACKEND(nearby-workers): sort them by distance once the phones share their position.
 */
export function useNearbyWorkers(category: Category | null) {
  const { result: found, retry } = useWorkers(category);
  const result: NearbyResult =
    found.status !== 'found'
      ? found
      : {
          status: 'found',
          workers: found.workers.flatMap((worker) => {
            const free = nextFree(worker, new Date());
            return free ? [{ worker, free }] : [];
          }),
        };
  return { result: category ? result : null, retry };
}

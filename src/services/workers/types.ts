import type { Category } from '../../data/categories';
import type { NearbyWorker } from '../../data/workers';

/** What the app needs from the server to find workers. */
export type WorkersApi = {
  /**
   * Verified workers of a category who are near `location`, nearest first. The server works out the
   * distances and the order; the app shows the list as it comes. Rejects when the server cannot be
   * reached.
   */
  findNearby: (search: { category: Category; location: string }) => Promise<NearbyWorker[]>;
};

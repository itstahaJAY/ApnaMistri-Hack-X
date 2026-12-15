import { useEffect, useState } from 'react';

import type { Category } from '../data/categories';
import type { NearbyWorker } from '../data/workers';
import { workersApi } from '../services/workers';

export type NearbyResult =
  { status: 'loading' } | { status: 'failed' } | { status: 'found'; workers: NearbyWorker[] };

const LOADING: NearbyResult = { status: 'loading' };

/** Workers of a category near `location`, nearest first. Null while no category is chosen. */
export function useNearbyWorkers(category: Category | null, location: string) {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<{ key: string; result: NearbyResult } | null>(null);
  const key = `${category}/${location}/${attempt}`;

  useEffect(() => {
    if (!category) return;
    // An answer that comes after the customer changed the search is dropped.
    let current = true;
    const show = (result: NearbyResult) => {
      if (current) setAnswer({ key, result });
    };
    workersApi.findNearby({ category, location }).then(
      (workers) => show({ status: 'found', workers }),
      () => show({ status: 'failed' }),
    );
    return () => {
      current = false;
    };
  }, [category, location, key]);

  return {
    result: category ? (answer?.key === key ? answer.result : LOADING) : null,
    retry: () => setAttempt((count) => count + 1),
  };
}

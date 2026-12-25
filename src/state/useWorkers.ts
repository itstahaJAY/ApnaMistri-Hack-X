import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import type { Category } from '../data/categories';
import type { Worker } from '../data/workers';
import { findWorkers } from '../services/workers';

export type WorkersResult =
  { status: 'loading' } | { status: 'failed' } | { status: 'found'; workers: Worker[] };

const LOADING: WorkersResult = { status: 'loading' };

/** Workers of a category, or of every one. They are loaded again each time the screen opens. */
export function useWorkers(category: Category | null) {
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState<{
    key: string;
    result: WorkersResult;
  } | null>(null);
  const key = `${category}/${attempt}`;

  useFocusEffect(
    useCallback(() => {
      // An answer that comes after the customer changed the search is dropped.
      let current = true;
      const show = (result: WorkersResult) => {
        if (current) setAnswer({ key, result });
      };
      findWorkers(category).then(
        (workers) => show({ status: 'found', workers }),
        () => show({ status: 'failed' }),
      );
      return () => {
        current = false;
      };
    }, [category, key]),
  );

  return {
    result: answer?.key === key ? answer.result : LOADING,
    retry: () => setAttempt((count) => count + 1),
  };
}

import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  calculateEarnings,
  SAMPLE_MONTHLY_GOAL_PKR,
  samplePayments,
  type Payment,
} from '../data/earnings';
import { readSaved, save } from '../utils/storage';
import { useToday } from './hooks';

const STORAGE_KEY = 'worker-earnings';

type SavedEarnings = { payments: Payment[]; monthlyGoalPkr: number };

const load = (): SavedEarnings =>
  readSaved<SavedEarnings>(STORAGE_KEY) ?? {
    payments: samplePayments(Date.now()),
    monthlyGoalPkr: SAMPLE_MONTHLY_GOAL_PKR,
  };

/**
 * What the worker earned, and the monthly goal, kept on this phone.
 * BACKEND(earnings): load the payments from the server and save the goal there.
 */
export function useEarnings() {
  const [saved, setSaved] = useState(load);
  const today = useToday();

  useEffect(() => save(STORAGE_KEY, saved), [saved]);

  /** A job counts once, however often its completion is reported. */
  const recordPayment = useCallback(
    (payment: Payment) =>
      setSaved((current) =>
        current.payments.some(({ bookingId }) => bookingId === payment.bookingId)
          ? current
          : { ...current, payments: [...current.payments, payment] },
      ),
    [],
  );
  const setMonthlyGoal = useCallback(
    (monthlyGoalPkr: number) => setSaved((current) => ({ ...current, monthlyGoalPkr })),
    [],
  );

  const earnings = useMemo(
    () => calculateEarnings(saved.payments, saved.monthlyGoalPkr, today),
    [saved, today],
  );
  return { earnings, recordPayment, setMonthlyGoal };
}

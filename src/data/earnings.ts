/** What one completed job earned. The customer pays the worker directly, outside the app. */
export type Payment = {
  bookingId: string;
  amountPkr: number;
  /** When the customer confirmed the job, in ms. Decides its day and month. */
  completedAt: number;
};

export type Earnings = {
  todayPkr: number;
  /** Jobs completed today. */
  todayJobs: number;
  monthPkr: number;
  monthlyGoalPkr: number;
  /** 0-100, and 100 only once the goal is really reached. */
  goalPercent: number;
  /** Every completed job. */
  lifetimeJobs: number;
  lifetimePkr: number;
};

/** Digits allowed in the monthly goal, so it always fits on Home. */
export const GOAL_MAX_DIGITS = 7;

/** "40,000" -> 40000 */
export const parseGoal = (text: string) =>
  Number(text.replace(/\D/g, '').slice(0, GOAL_MAX_DIGITS));

const startOfDay = (time: number) => new Date(time).setHours(0, 0, 0, 0);

const sum = (payments: Payment[]) =>
  payments.reduce((total, { amountPkr }) => total + amountPkr, 0);

/**
 * Every earnings figure in the app comes from here. Nothing is stored per day or month, so
 * both start again by themselves while the lifetime totals keep growing.
 */
export function calculateEarnings(
  payments: Payment[],
  monthlyGoalPkr: number,
  now: number,
): Earnings {
  const month = new Date(now);
  const today = payments.filter(({ completedAt }) => startOfDay(completedAt) === startOfDay(now));
  const monthPkr = sum(
    payments.filter(({ completedAt }) => {
      const date = new Date(completedAt);
      return date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear();
    }),
  );
  return {
    todayPkr: sum(today),
    todayJobs: today.length,
    monthPkr,
    monthlyGoalPkr,
    goalPercent: Math.min(100, Math.floor((monthPkr * 100) / monthlyGoalPkr)),
    lifetimeJobs: payments.length,
    lifetimePkr: sum(payments),
  };
}

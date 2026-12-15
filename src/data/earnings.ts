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

/** BACKEND(sample-data): totals of the jobs done before the payments listed below. */
export const sampleEarlierTotals = { jobs: 847, earnedPkr: 2_058_400 };

export const SAMPLE_MONTHLY_GOAL_PKR = 40000;

/**
 * BACKEND(sample-data): replace with the API response. The dates follow the first day the
 * app is opened, so today and this month have something to show.
 */
export function samplePayments(now: number): Payment[] {
  const payment = (bookingId: string, daysAgo: number, amountPkr: number): Payment => {
    const day = new Date(now);
    day.setDate(day.getDate() - daysAgo);
    return {
      bookingId,
      amountPkr,
      completedAt: daysAgo === 0 ? startOfDay(now) : day.setHours(17, 0, 0, 0),
    };
  };
  return [
    payment('am-4781', 11, 3600),
    payment('am-4795', 9, 4200),
    payment('am-4812', 7, 2500),
    payment('am-4826', 5, 3500),
    payment('am-4839', 3, 2800),
    payment('am-4845', 2, 2200),
    payment('am-4851', 1, 3000),
    payment('am-4863', 0, 2700),
    payment('am-4866', 0, 2500),
  ];
}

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
      return (
        date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear()
      );
    }),
  );
  return {
    todayPkr: sum(today),
    todayJobs: today.length,
    monthPkr,
    monthlyGoalPkr,
    goalPercent: Math.min(100, Math.floor((monthPkr * 100) / monthlyGoalPkr)),
    lifetimeJobs: sampleEarlierTotals.jobs + payments.length,
    lifetimePkr: sampleEarlierTotals.earnedPkr + sum(payments),
  };
}

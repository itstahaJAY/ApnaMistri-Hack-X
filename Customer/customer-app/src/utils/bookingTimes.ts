import type { Worker } from '../data/workers';
import { t, tDay } from '../i18n';

/** A day and time range, e.g. { day: 'Tuesday, Dec 16', from: '4:00 PM', to: '5:00 PM' }. */
export type TimeSlot = { day: string; from: string; to: string };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** The working day, in minutes after midnight. */
const OPENS = 6 * 60;
const CLOSES = 22 * 60;
const HOUR = 60;

/** "Tuesday, Dec 16". It identifies the day too, so it is always English; show it with `tDay`. */
export const formatDay = (date: Date) =>
  `${WEEKDAYS[date.getDay()]}, ${MONTHS[date.getMonth()]} ${date.getDate()}`;

/** "Today" or "Tue", for the date picker. */
export const shortDay = (date: Date, index: number) =>
  t(index === 0 ? 'Today' : WEEKDAYS[date.getDay()].slice(0, 3));

/** "Tuesday, Dec 16 · 4:00 PM–5:00 PM" */
export const formatSlot = ({ day, from, to }: TimeSlot) => `${tDay(day)} · ${from}–${to}`;

/** "4:00 PM–6:00 PM today", or "… on Friday, Dec 18" for a day further away. */
export function formatFree({ day, from, to }: TimeSlot) {
  const [today, tomorrow] = bookableDays(new Date()).map(formatDay);
  if (day === today) return t('{from}–{to} today', { from, to });
  if (day === tomorrow) return t('{from}–{to} tomorrow', { from, to });
  return t('{from}–{to} on {day}', { from, to, day: tDay(day) });
}

/** "2:30 PM" -> 870 */
export function toMinutes(time: string) {
  const [clock, half] = time.split(' ');
  const [hours, minutes] = clock.split(':').map(Number);
  return ((hours % 12) + (half === 'PM' ? 12 : 0)) * 60 + minutes;
}

/** 870 -> "2:30 PM" */
export function toTime(total: number) {
  const minutes = total % (24 * HOUR);
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

const halfHours = (from: number, to: number) => {
  const times: string[] = [];
  for (let at = Math.ceil(from / 30) * 30; at <= to; at += 30) times.push(toTime(at));
  return times;
};

export const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** Today and the six days after it: the only days that can be booked. */
export const bookableDays = (now: Date) =>
  Array.from(
    { length: 7 },
    (_, index) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + index),
  );

/** Times a job can start at on `date`. Empty when the day is over. */
export function startTimes(date: Date, now: Date) {
  const minutesNow = now.getHours() * 60 + now.getMinutes();
  return halfHours(isSameDay(date, now) ? Math.max(OPENS, minutesNow) : OPENS, CLOSES - HOUR);
}

/** Times a search that starts at `from` can end at: an hour later or more. */
export const endTimes = (from: string) => halfHours(toMinutes(from) + HOUR, CLOSES);

/** The next three two-hour windows, for an urgent booking. */
export function urgentWindows(now: Date): TimeSlot[] {
  return [0, 2, 4].map((later) => {
    const from = (now.getHours() + later) * HOUR;
    return {
      day: from < 24 * HOUR ? 'Today' : 'Tomorrow',
      from: toTime(from),
      to: toTime(from + 2 * HOUR),
    };
  });
}

/** The one-hour slots inside a search window. */
function hourSlots({ day, from, to }: TimeSlot): TimeSlot[] {
  const slots: TimeSlot[] = [];
  for (let at = toMinutes(from); at + HOUR <= toMinutes(to); at += HOUR) {
    slots.push({ day, from: toTime(at), to: toTime(at + HOUR) });
  }
  return slots;
}

/** The one-hour slots inside a search window when the worker works and is not booked. */
export function freeSlots({ availability, busy }: Worker, searchWindow: TimeSlot) {
  const hours = availability[searchWindow.day.split(',')[0]];
  if (!hours?.working) return [];
  return hourSlots(searchWindow).filter(
    ({ day, from, to }) =>
      toMinutes(from) >= toMinutes(hours.from) &&
      toMinutes(to) <= toMinutes(hours.to) &&
      !busy.some(
        (taken) =>
          taken.day === day &&
          toMinutes(taken.from) < toMinutes(to) &&
          toMinutes(from) < toMinutes(taken.to),
      ),
  );
}

/** The next day the worker has a free hour, with the working hours that are left. */
export function nextFree(worker: Worker, now: Date): TimeSlot | null {
  for (const date of bookableDays(now)) {
    const hours = worker.availability[WEEKDAYS[date.getDay()]];
    const [start] = startTimes(date, now);
    if (!hours?.working || !start) continue;
    const from = toTime(Math.max(toMinutes(hours.from), toMinutes(start)));
    const free = { day: formatDay(date), from, to: hours.to };
    if (freeSlots(worker, free).length > 0) return free;
  }
  return null;
}

/** The same slot an hour later, or an hour earlier at the end of the day. */
export function hourLater({ day, from, to }: TimeSlot): TimeSlot {
  const change = toMinutes(to) + HOUR <= CLOSES ? HOUR : -HOUR;
  return {
    day,
    from: toTime(toMinutes(from) + change),
    to: toTime(toMinutes(to) + change),
  };
}

/** The bookable date a slot is on, or tomorrow when it has passed. */
export function dateOf({ day }: TimeSlot, now: Date) {
  const days = bookableDays(now);
  return days.find((date) => formatDay(date) === day) ?? days[1];
}

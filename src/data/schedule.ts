import { t, tDay } from '../i18n';

/** A day and time range, e.g. { day: 'Today', from: '4:00 PM', to: '5:00 PM' }. */
export type TimeSlot = { day: string; from: string; to: string };

export const WEEKDAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;
export type Weekday = (typeof WEEKDAYS)[number];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_MS = 86_400_000;

const dayAfterToday = (days: number) => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
};
// `getDay` starts the week on Sunday.
const weekdayOf = (date: Date) => WEEKDAYS[(date.getDay() + 6) % 7];
const shortDate = (date: Date) => `${MONTHS[date.getMonth()]} ${date.getDate()}`;

/** The seven days that can be booked: today, as "Today", and the six days after it. */
export const bookingWeek = (): { name: string; weekday: Weekday; date: string }[] =>
  Array.from({ length: 7 }, (_, index) => {
    const date = dayAfterToday(index);
    const weekday = weekdayOf(date);
    return { name: index === 0 ? 'Today' : weekday, weekday, date: shortDate(date) };
  });

/** "Today, Dec 13". A day that already has its date stays as it is. */
export const fullDate = (day: string) => {
  const found = bookingWeek().find(({ name }) => name === day);
  if (found) return `${day}, ${found.date}`;
  return WEEKDAYS.includes(day as Weekday) ? nextWeekday(day as Weekday) : day;
};

/** The first such day after today: "Monday, Dec 15" */
export function nextWeekday(weekday: Weekday) {
  const ahead = [1, 2, 3, 4, 5, 6, 7].map(dayAfterToday);
  return `${weekday}, ${shortDate(ahead.find((date) => weekdayOf(date) === weekday) ?? ahead[6])}`;
}

/** The last such day before today. */
export function lastWeekday(weekday: Weekday) {
  const past = [-1, -2, -3, -4, -5, -6, -7].map(dayAfterToday);
  return `${weekday}, ${shortDate(past.find((date) => weekdayOf(date) === weekday) ?? past[6])}`;
}

/** "Saturday, Dec 13" -> "Today", "Monday, Dec 15" -> "Monday". Other weeks keep their date. */
export const dayFromDate = (date: string) =>
  bookingWeek().find((day) => date === `${day.weekday}, ${day.date}`)?.name ?? date;

/** The slot with its real date, which means the same on every phone: "Saturday, Dec 13". */
export function slotWithDate(slot: TimeSlot): TimeSlot {
  const found = bookingWeek().find(({ name }) => name === slot.day);
  return found ? { ...slot, day: `${found.weekday}, ${found.date}` } : slot;
}

/** Days from today to a date like "Monday, Dec 15"; negative when it has passed. */
export function daysUntil(date: string) {
  const [month, day] = (date.split(', ')[1] ?? '').split(' ');
  const today = dayAfterToday(0);
  const at = new Date(today.getFullYear(), MONTHS.indexOf(month), Number(day));
  const days = Math.round((at.getTime() - today.getTime()) / DAY_MS);
  // The date has no year, so take the nearest one.
  if (days > 183) return days - 365;
  return days < -183 ? days + 365 : days;
}

/** Whole hours a working day can start or end at: 6:00 AM to 10:00 PM. */
export const HOURS = Array.from({ length: 17 }, (_, index) => {
  const hour = index + 6;
  return `${hour % 12 || 12}:00 ${hour < 12 ? 'AM' : 'PM'}`;
});

/** "2:30 PM" -> 870 */
export function toMinutes(time: string) {
  const [clock, half] = time.split(' ');
  const [hours, minutes] = clock.split(':').map(Number);
  return ((hours % 12) + (half === 'PM' ? 12 : 0)) * 60 + minutes;
}

/** "Monday, 2:00–6:00 PM" or "Monday, 9:00 AM–1:00 PM" */
export function formatSlot({ day, from, to }: TimeSlot) {
  const [start, half] = from.split(' ');
  return `${tDay(day)}, ${to.endsWith(half) ? start : from}–${to}`;
}

export const slotsOverlap = (a: TimeSlot, b: TimeSlot) =>
  a.day === b.day && toMinutes(a.from) < toMinutes(b.to) && toMinutes(b.from) < toMinutes(a.to);

export type DayHours = { working: boolean; from: string; to: string };
export type Availability = Record<Weekday, DayHours>;

const WORK_DAY: DayHours = { working: true, from: '9:00 AM', to: '7:00 PM' };

/** BACKEND(sample-data): replace with the API response. */
export const sampleAvailability: Availability = {
  Monday: WORK_DAY,
  Tuesday: WORK_DAY,
  Wednesday: WORK_DAY,
  Thursday: WORK_DAY,
  Friday: WORK_DAY,
  Saturday: WORK_DAY,
  Sunday: { ...WORK_DAY, working: false },
};

/** "Monday–Saturday, 9:00 AM–7:00 PM"; days with other hours follow after a semicolon. */
export function describeAvailability(availability: Availability) {
  const groups: { first: Weekday; last: Weekday; hours: string }[] = [];
  WEEKDAYS.forEach((day, index) => {
    const { working, from, to } = availability[day];
    if (!working) return;
    const hours = `${from}–${to}`;
    const previous = groups[groups.length - 1];
    if (previous?.hours === hours && previous.last === WEEKDAYS[index - 1]) previous.last = day;
    else groups.push({ first: day, last: day, hours });
  });
  if (groups.length === 0) return t('No working days');
  return groups
    .map(
      ({ first, last, hours }) =>
        `${first === last ? t(first) : `${t(first)}–${t(last)}`}, ${hours}`,
    )
    .join('; ');
}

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

/**
 * BACKEND(calendar): the seven days that can be booked. Sample calendar that matches the sample
 * bookings; replace it with one built from the real date.
 */
export const BOOKING_WEEK: readonly { name: string; weekday: Weekday; date: string }[] = [
  { name: 'Today', weekday: 'Saturday', date: 'Dec 13' },
  { name: 'Sunday', weekday: 'Sunday', date: 'Dec 14' },
  { name: 'Monday', weekday: 'Monday', date: 'Dec 15' },
  { name: 'Tuesday', weekday: 'Tuesday', date: 'Dec 16' },
  { name: 'Wednesday', weekday: 'Wednesday', date: 'Dec 17' },
  { name: 'Thursday', weekday: 'Thursday', date: 'Dec 18' },
  { name: 'Friday', weekday: 'Friday', date: 'Dec 19' },
];

/** "Today, Dec 13" */
export const fullDate = (day: string) => {
  const found = BOOKING_WEEK.find(({ name }) => name === day);
  return found ? `${day}, ${found.date}` : day;
};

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

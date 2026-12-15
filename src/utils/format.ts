const pad = (value: number) => String(value).padStart(2, '0');

/** 2500 -> "2,500" */
export const formatNumber = (value: number) =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** 2500 -> "PKR 2,500" */
export const formatPkr = (amount: number) => `PKR ${formatNumber(amount)}`;

/** 872 -> "00:14:32" */
export const formatTimer = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60].map(pad).join(':');

/** 872 -> "14 min 32 sec" */
export function formatDuration(seconds: number) {
  const hours = Math.floor(seconds / 3600);
  const rest = `${Math.floor((seconds % 3600) / 60)} min ${seconds % 60} sec`;
  return hours > 0 ? `${hours} hr ${rest}` : rest;
}

/** A local clock time such as "2:04 PM". */
export function formatClock(timestamp: number) {
  const date = new Date(timestamp);
  const hours = date.getHours();
  return `${hours % 12 || 12}:${pad(date.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const formatWeekday = (timestamp: number) => WEEKDAYS[new Date(timestamp).getDay()];

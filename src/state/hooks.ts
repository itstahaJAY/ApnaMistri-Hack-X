import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const startOfToday = () => new Date().setHours(0, 0, 0, 0);

/** Start of the current day in ms. It changes at midnight, also while the app stays open. */
export function useToday() {
  const [today, setToday] = useState(startOfToday);
  useEffect(() => {
    const check = () => setToday(startOfToday());
    const timer = setInterval(check, 30000);
    // Timers stop in the background, so look again when the worker returns.
    const listener = AppState.addEventListener('change', check);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return today;
}

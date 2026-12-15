import { useCallback, useEffect, useRef, useState } from 'react';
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

/** Runs callbacks after a delay and cancels the ones still waiting on unmount. */
export function useTimers() {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);
  return useCallback((run: () => void, delay: number) => {
    timers.current.push(setTimeout(run, delay));
  }, []);
}

/**
 * Records by id. `read` always returns the latest one, so a delayed answer can
 * check that nothing has changed in the meantime.
 */
export function useRecords<T>(initial: () => Record<string, T>, fallback?: T) {
  const [records, setRecords] = useState(initial);
  const latest = useRef(records);
  const read = useCallback(
    (id: string): T | undefined => latest.current[id] ?? fallback,
    [fallback],
  );
  const add = useCallback((id: string, record: T) => {
    latest.current = { ...latest.current, [id]: record };
    setRecords(latest.current);
  }, []);
  const patch = useCallback(
    (id: string, changes: Partial<T>) => {
      const current = latest.current[id] ?? fallback;
      if (!current) return;
      latest.current = { ...latest.current, [id]: { ...current, ...changes } };
      setRecords(latest.current);
    },
    [fallback],
  );
  return { records, read, add, patch };
}

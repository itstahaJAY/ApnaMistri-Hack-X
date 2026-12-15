import { useCallback, useEffect, useRef, useState } from 'react';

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

/** The current time, updated every `interval` ms. Null stops it. */
export function useNow(interval: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (interval === null) return;
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);
  return now;
}

export type Records<T> = ReturnType<typeof useRecords<T & { id: string }>>;

/**
 * A list of records, newest first. `read` always returns the latest one, so a delayed answer can
 * check that nothing has changed in the meantime.
 */
export function useRecords<T extends { id: string }>() {
  const [records, setRecords] = useState<T[]>([]);
  const latest = useRef(records);
  const save = useCallback((next: T[]) => {
    latest.current = next;
    setRecords(next);
  }, []);

  const read = useCallback((id: string) => latest.current.find((item) => item.id === id), []);
  const add = useCallback((record: T) => save([record, ...latest.current]), [save]);
  const remove = useCallback(
    (id: string) => save(latest.current.filter((item) => item.id !== id)),
    [save],
  );
  const patch = useCallback(
    (id: string, changes: Partial<T>) =>
      save(latest.current.map((item) => (item.id === id ? { ...item, ...changes } : item))),
    [save],
  );
  return { records, read, add, remove, patch };
}

import { router, usePathname } from 'expo-router';
import { useEffect, useEffectEvent, useRef } from 'react';
import { Keyboard } from 'react-native';

import { useWorker } from './WorkerProvider';

/**
 * BACKEND(calls), demo only: the customer calls once, this long after the worker has
 * departed. Replace the timer with the calling service's event and open the same route.
 */
const DEMO_CALL_AFTER_MS = 8000;

/** Opens the call screen when a customer calls, whatever screen the worker is on. */
export function useIncomingCalls() {
  const { bookings, isLive, sessionFor } = useWorker();
  const pathname = usePathname();
  const called = useRef(new Set<string>());
  // A real customer does not call by themselves.
  const callerId = bookings.find(
    ({ id }) => !isLive(id) && sessionFor(id).stage === 'departed',
  )?.id;

  const ring = useEffectEvent((id: string) => {
    // Once per job, and not while the worker is already in a call.
    if (called.current.has(id) || pathname.startsWith('/call/')) return;
    called.current.add(id);
    Keyboard.dismiss();
    router.push(`/call/${id}?incoming=1`);
  });

  useEffect(() => {
    if (!callerId) return;
    const timer = setTimeout(() => ring(callerId), DEMO_CALL_AFTER_MS);
    return () => clearTimeout(timer);
  }, [callerId]);
}

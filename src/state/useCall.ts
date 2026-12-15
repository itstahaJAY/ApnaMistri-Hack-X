import { useEffect, useState } from 'react';

/** `ringing` is an incoming call that has not been answered; `calling` is one we make. */
export type CallStatus = 'ringing' | 'calling' | 'connecting' | 'connected';

/**
 * BACKEND(calls), demo only: nobody is called and there is no sound. The customer
 * "answers" by itself after this long. Replace the timers with the calling service's
 * events, and pass `muted` and `speakerOn` on to it.
 */
const DEMO_ANSWER_MS = 3000;
const DEMO_CONNECT_MS = 1200;

/** One voice call. It starts with the screen and ends when the screen closes. */
export function useCall(incoming = false) {
  const [status, setStatus] = useState<CallStatus>(incoming ? 'ringing' : 'calling');
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);

  useEffect(() => {
    // Rings until it is answered or declined.
    if (status === 'ringing') return;
    if (status === 'connected') {
      const startedAt = Date.now();
      const timer = setInterval(
        () => setSeconds(Math.floor((Date.now() - startedAt) / 1000)),
        500,
      );
      return () => clearInterval(timer);
    }
    const timer = setTimeout(
      () => setStatus(status === 'calling' ? 'connecting' : 'connected'),
      status === 'calling' ? DEMO_ANSWER_MS : DEMO_CONNECT_MS,
    );
    return () => clearTimeout(timer);
  }, [status]);

  return {
    status,
    seconds,
    muted,
    speakerOn,
    answer: () => setStatus('connecting'),
    toggleMute: () => setMuted((on) => !on),
    toggleSpeaker: () => setSpeakerOn((on) => !on),
  };
}

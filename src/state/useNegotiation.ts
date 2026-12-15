import { useEffect, useState } from 'react';

import { t } from '../i18n';
import type { ChatImage, ChatMessage } from '../data/job';
import type { Worker } from '../data/workers';
import { formatPkr } from '../utils/format';
import { createMessage } from './messages';

/**
 * BACKEND(negotiation), demo only: the worker agrees to every counteroffer by itself after this
 * long. Replace the timer with the worker's real answer, which can also be another price.
 */
const DEMO_REPLY_MS = 2500;

/** Price talk with one worker about an urgent job. It starts over when the screen opens again. */
export function useNegotiation(worker: Worker) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createMessage(
      'worker',
      t('Assalam o Alaikum! I can do the work. My offer is {price}.', {
        price: formatPkr(worker.offerPkr),
      }),
    ),
  ]);
  const [counterPkr, setCounterPkr] = useState<number | null>(null);
  const [agreed, setAgreed] = useState(false);

  const add = (message: ChatMessage) => setMessages((current) => [...current, message]);

  useEffect(() => {
    if (counterPkr === null) return;
    const timer = setTimeout(() => {
      const text = t('Agreed, {price} works for me.', { price: formatPkr(counterPkr) });
      setMessages((current) => [...current, createMessage('worker', text)]);
      setAgreed(true);
    }, DEMO_REPLY_MS);
    return () => clearTimeout(timer);
  }, [counterPkr]);

  return {
    messages,
    /** The customer's counteroffer, or null while they have not made one. */
    counterPkr,
    /** The worker accepted `counterPkr`. */
    agreed,
    send: (text: string, image?: ChatImage) => add(createMessage('customer', text, image)),
    offer: (amountPkr: number) => {
      add(
        createMessage(
          'customer',
          t('Would {price} work for you?', { price: formatPkr(amountPkr) }),
        ),
      );
      setCounterPkr(amountPkr);
    },
  };
}

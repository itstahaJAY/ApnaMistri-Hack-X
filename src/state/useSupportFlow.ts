import { useMemo } from 'react';

import { t } from '../i18n';
import type { ChatImage } from '../data/job';
import type { SupportQuery, SupportQueryDraft } from '../data/support';
import { useTimers, type Records } from './hooks';
import { createMessage, nextId } from './messages';
import type { NewNotification } from './useBookingFlow';

/**
 * BACKEND(support, support-accept, support-chat), demo only: the query is "received", accepted and
 * answered by itself after this long. Replace the `later` calls below with the real request and the
 * real events from the Admin dashboard.
 */
const DEMO_SEND_MS = 900;
const DEMO_ACCEPT_MS = 15_000;
const DEMO_ADMIN_REPLY_MS = 3000;
const demoReferenceId = () => `SUP-${String(Date.now()).slice(-5)}`;

/** Tells the customer what Admin did with a query. */
export type NotifySupport = (query: SupportQuery, notification: NewNotification) => void;

/** A support query: sending -> submitted -> accepted. Every query has its own chat. */
export function useSupportFlow({ read, add, patch }: Records<SupportQuery>, notify: NotifySupport) {
  const later = useTimers();

  return useMemo(() => {
    const adminAccepts = (id: string) => {
      const query = read(id);
      if (query?.status !== 'submitted') return;
      const greeting = t(
        'Hello, this is Apna Mistri Admin Support. We have accepted your query about “{category}”. Please share anything else we should know.',
        { category: t(query.category) },
      );
      patch(id, { status: 'accepted', messages: [createMessage('admin', greeting)] });
      notify(query, {
        icon: 'headset',
        title: t('Admin accepted your support query'),
        text: t('You can now chat with Apna Mistri Admin Support.'),
      });
    };

    const adminAnswers = (id: string) => {
      const query = read(id);
      if (!query) return;
      const reply = createMessage(
        'admin',
        t('Thank you. We have noted this and will update you in this chat.'),
      );
      patch(id, { messages: [...query.messages, reply] });
      notify(query, {
        icon: 'headset',
        title: t('New message from Admin Support'),
        text: reply.text,
      });
    };

    return {
      /** Adds a query next to the earlier ones and returns its ID. */
      submitQuery: ({ category, details }: SupportQueryDraft) => {
        const id = nextId('query');
        add({
          id,
          category,
          details: details.trim(),
          status: 'sending',
          referenceId: null,
          submittedAt: Date.now(),
          messages: [],
        });
        later(() => {
          patch(id, { status: 'submitted', referenceId: demoReferenceId() });
          later(() => adminAccepts(id), DEMO_ACCEPT_MS);
        }, DEMO_SEND_MS);
        return id;
      },
      sendSupportMessage: (id: string, text: string, image?: ChatImage) => {
        const query = read(id);
        if (query?.status !== 'accepted') return;
        const isFirst = !query.messages.some(({ from }) => from === 'customer');
        patch(id, { messages: [...query.messages, createMessage('customer', text, image)] });
        // The demo admin answers once.
        if (isFirst) later(() => adminAnswers(id), DEMO_ADMIN_REPLY_MS);
      },
    };
  }, [add, later, notify, patch, read]);
}

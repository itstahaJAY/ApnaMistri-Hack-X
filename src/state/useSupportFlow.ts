import { useMemo } from 'react';

import { t } from '../i18n';
import type { ChatImage } from '../data/job';
import { describeQuery, type SupportQuery, type SupportQueryDraft } from '../data/support';
import { useRecords, useTimers } from './hooks';
import { createMessage, nextId } from './messages';
import type { NewNotification } from './useRequestFlow';

/**
 * BACKEND(support, support-accept, support-chat), demo only: the query is "received",
 * accepted and answered by itself after this long. Replace the `later` calls below with
 * the real request and the real events from the Admin dashboard.
 */
const DEMO_SEND_MS = 900;
const DEMO_ACCEPT_MS = 15000;
const DEMO_ADMIN_REPLY_MS = 3000;
const demoReferenceId = () => `SUP-${String(Date.now()).slice(-5)}`;

const noQueries = (): Record<string, SupportQuery> => ({});

/** A support query: sending -> submitted -> accepted. Every query has its own chat. */
export function useSupportFlow(notify: (notification: NewNotification) => void) {
  const { records, read, add, patch } = useRecords<SupportQuery>(noQueries);
  const later = useTimers();

  const actions = useMemo(() => {
    const accept = (id: string) => {
      const query = read(id);
      if (query?.status !== 'submitted') return;
      patch(id, {
        status: 'accepted',
        messages: [
          createMessage(
            'admin',
            t(
              'Hello, this is Apna Mistri Admin Support. We have accepted your query about “{category}”. Please share anything else we should know.',
              { category: t(query.category) },
            ),
          ),
        ],
      });
      notify({
        kind: 'supportAccepted',
        title: t('Admin accepted your support query'),
        lines: [
          { text: t('You can now chat with Apna Mistri Admin Support.'), strong: true },
          { text: describeQuery(query) },
        ],
        action: t('Open chat'),
        targetId: id,
      });
    };

    return {
      /** Adds a query next to the earlier ones and returns its id. */
      submitQuery: ({ category, details }: SupportQueryDraft) => {
        const id = nextId('query');
        add(id, {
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
          later(() => accept(id), DEMO_ACCEPT_MS);
        }, DEMO_SEND_MS);
        return id;
      },
      sendSupportMessage: (id: string, text: string, image?: ChatImage) => {
        const query = read(id);
        if (query?.status !== 'accepted') return;
        const isFirst = !query.messages.some(({ from }) => from === 'worker');
        patch(id, { messages: [...query.messages, createMessage('worker', text, { image })] });
        // The demo admin answers once.
        if (!isFirst) return;
        later(() => {
          const current = read(id);
          if (!current) return;
          const reply = createMessage(
            'admin',
            t('Thank you. We have noted this and will update you in this chat.'),
          );
          patch(id, { messages: [...current.messages, reply] });
          notify({
            kind: 'supportMessage',
            title: t('New message from Admin Support'),
            lines: [{ text: reply.text, strong: true }, { text: describeQuery(current) }],
            action: t('Reply'),
            targetId: id,
          });
        }, DEMO_ADMIN_REPLY_MS);
      },
    };
  }, [add, later, notify, patch, read]);

  return { queries: records, supportActions: actions };
}

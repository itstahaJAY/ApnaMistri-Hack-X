import { useMemo, useState } from 'react';

import { t } from '../i18n';
import type { ChatImage } from '../data/job';
import type { SupportQuery, SupportQueryDraft } from '../data/support';
import { nextId } from '../state/messages';
import { toMessage } from './messages';
import { sendQuery, sendSupportMessage, type LiveQuery, type Snapshot } from './server';

const toQuery = (live: LiveQuery): SupportQuery => ({
  id: live.id,
  category: live.category as SupportQuery['category'],
  details: live.details,
  status: live.status,
  referenceId: live.referenceId,
  submittedAt: live.submittedAt,
  messages: live.messages.map((message) => ({
    ...toMessage(message),
    ...(message.greeting && {
      text: t(
        'Hello, this is Apna Mistri Admin Support. We have accepted your query about “{category}”. Please share anything else we should know.',
        { category: t(live.category) },
      ),
    }),
  })),
});

/** The support queries on the server, and the one that is being sent. The newest is first. */
export function useLiveSupport(
  support: LiveQuery[],
  save: (work: () => Promise<Snapshot>) => Promise<boolean>,
) {
  const [sending, setSending] = useState<SupportQuery | null>(null);
  const actions = useMemo(
    () => ({
      /** Sends a query and returns its ID. It is gone again when the server cannot be reached. */
      submitQuery: ({ category, details }: SupportQueryDraft) => {
        const id = nextId('query');
        setSending({
          id,
          category,
          details: details.trim(),
          status: 'sending',
          referenceId: null,
          submittedAt: Date.now(),
          messages: [],
        });
        void save(() => sendQuery({ id, category, details })).then(() => setSending(null));
        return id;
      },
      sendSupportMessage: (id: string, text: string, image?: ChatImage) => {
        const photo = image?.base64
          ? { base64: image.base64, width: image.width, height: image.height }
          : undefined;
        void save(() => sendSupportMessage(id, { text, image: photo }));
      },
    }),
    [save],
  );
  const queries = support.map(toQuery);
  const isSaved = queries.some(({ id }) => id === sending?.id);
  return {
    queries: sending && !isSaved ? [sending, ...queries] : queries,
    ...actions,
  };
}

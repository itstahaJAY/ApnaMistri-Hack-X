import { useState } from 'react';

import { useLanguage } from '../../../i18n';
import { SupportScreen } from '../../../screens/SupportScreen';
import { SupportSentScreen } from '../../../screens/SupportSentScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { goBack, openTab } from '../../../utils/navigation';

/** One route for the form and its confirmation: going back skips the sent form. */
export default function NewSupportQueryRoute() {
  useLanguage();
  const { supportQueries, submitQuery } = useCustomer();
  const [queryId, setQueryId] = useState<string | null>(null);
  const query = supportQueries.find(({ id }) => id === queryId);

  if (query && query.status !== 'sending') {
    return <SupportSentScreen query={query} onBack={goBack} onGoHome={() => openTab('home')} />;
  }
  return (
    <SupportScreen
      raised={supportQueries.map(({ category }) => category)}
      sending={queryId !== null}
      onBack={goBack}
      onSubmit={(draft) => setQueryId(submitQuery(draft))}
    />
  );
}

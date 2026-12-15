import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useLanguage } from '../../../i18n';
import { sampleWorkers } from '../../../data/workers';
import { WorkersScreen } from '../../../screens/WorkersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { goBack } from '../../../utils/navigation';

/** Results of a scheduled search. `?declined=1` first tells that the last worker declined. */
export default function WorkersRoute() {
  useLanguage();
  const { declined } = useLocalSearchParams<{ declined?: string }>();
  const { search, update } = useSearch();
  const [showDeclined, setShowDeclined] = useState(declined === '1');
  if (!search.category) return <Redirect href="/book" />;

  const lastClosed = search.closed.at(-1)?.workerId;
  return (
    <WorkersScreen
      search={search}
      category={search.category}
      workers={sampleWorkers}
      declinedBy={
        (showDeclined && sampleWorkers.find((worker) => worker.id === lastClosed)) || null
      }
      onDismissDeclined={() => setShowDeclined(false)}
      onBack={goBack}
      // The form is not below this screen when the search was reopened.
      onEdit={() => router.dismissTo('/book')}
      onViewProfile={(worker) => {
        // A slot belongs to one worker, so another profile starts without one.
        update({ worker, slot: worker.id === search.worker?.id ? search.slot : null });
        router.push('/book/worker');
      }}
    />
  );
}

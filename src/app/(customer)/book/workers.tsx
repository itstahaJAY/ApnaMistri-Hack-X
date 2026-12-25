import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { useLanguage } from '../../../i18n';
import { WorkersScreen } from '../../../screens/WorkersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { useWorkers } from '../../../state/useWorkers';
import { freeSlots } from '../../../utils/bookingTimes';
import { goBack } from '../../../utils/navigation';

/** Results of a scheduled search. `?declined=1` first tells that the last worker declined. */
export default function WorkersRoute() {
  useLanguage();
  const { declined } = useLocalSearchParams<{ declined?: string }>();
  const { search, update } = useSearch();
  const [showDeclined, setShowDeclined] = useState(declined === '1');
  const { result } = useWorkers(search.category);
  if (!search.category) return <Redirect href="/book" />;

  const found = result.status === 'found' ? result.workers : [];
  const lastClosed = search.closed.at(-1)?.workerId;
  const workers = found.filter(
    (worker) =>
      freeSlots(worker, search.scheduledWindow).length > 0 ||
      search.closed.some(({ workerId }) => workerId === worker.id),
  );
  return (
    <WorkersScreen
      search={search}
      category={search.category}
      status={result.status}
      workers={workers}
      declinedBy={(showDeclined && found.find((worker) => worker.id === lastClosed)) || null}
      onDismissDeclined={() => setShowDeclined(false)}
      onBack={goBack}
      // The form is not below this screen when the search was reopened.
      onEdit={() => router.dismissTo('/book')}
      onViewProfile={(worker) => {
        // A slot belongs to one worker, so another profile starts without one.
        update({
          worker,
          slot: worker.id === search.worker?.id ? search.slot : null,
        });
        router.push('/book/worker');
      }}
    />
  );
}

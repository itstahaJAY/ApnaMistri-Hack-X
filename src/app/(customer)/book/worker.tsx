import { Redirect, router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { WorkerProfileScreen } from '../../../screens/WorkerProfileScreen';
import { useSearch } from '../../../state/SearchProvider';
import { goBack } from '../../../utils/navigation';

export default function WorkerProfileRoute() {
  useLanguage();
  const { search, update } = useSearch();
  if (!search.worker || !search.category) return <Redirect href="/book" />;

  return (
    <WorkerProfileScreen
      worker={search.worker}
      category={search.category}
      searchWindow={search.scheduledWindow}
      selected={search.slot}
      onSelect={(slot) => update({ slot })}
      onBack={goBack}
      onRequest={() => router.push('/book/review')}
    />
  );
}

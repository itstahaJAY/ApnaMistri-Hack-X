import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { t, useLanguage } from '../../../i18n';
import { suggestCategories, type Category } from '../../../data/categories';
import { FindWorkersScreen } from '../../../screens/FindWorkersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { useNearbyWorkers } from '../../../state/useNearbyWorkers';
import { dateOf } from '../../../utils/bookingTimes';
import { goBack } from '../../../utils/navigation';

/**
 * Find workers by service. Their profile and the request are the ones of a scheduled booking, for
 * the hours the worker is free. `?typing=1` opens the keyboard.
 */
export default function FindWorkersRoute() {
  useLanguage();
  const { typing } = useLocalSearchParams<{ typing?: string }>();
  const { search, update } = useSearch();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  // BACKEND(nearby-workers): send the phone's position once there is a real map.
  const { result, retry } = useNearbyWorkers(category, search.location);

  return (
    <FindWorkersScreen
      typing={typing === '1'}
      query={query}
      category={category}
      suggestions={suggestCategories(query)}
      result={result}
      location={search.location}
      onChangeQuery={(text) => {
        setQuery(text);
        setCategory(null);
      }}
      onSelectCategory={(name) => {
        setQuery(t(name));
        setCategory(name);
      }}
      onRetry={retry}
      onBack={goBack}
      onViewProfile={({ worker, free }) => {
        update({
          type: 'scheduled',
          category,
          worker,
          date: dateOf(free, new Date()),
          scheduledWindow: free,
          // A slot belongs to one worker, so another profile starts without one.
          slot: worker.id === search.worker?.id ? search.slot : null,
        });
        router.push('/book/worker');
      }}
    />
  );
}

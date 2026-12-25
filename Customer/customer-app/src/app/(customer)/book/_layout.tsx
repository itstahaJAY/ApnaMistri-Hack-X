import { Stack, useGlobalSearchParams } from 'expo-router';

import { findCategory } from '../../../data/categories';
import { useCustomer } from '../../../state/CustomerProvider';
import { resumeSearch, SearchProvider } from '../../../state/SearchProvider';
import { colors } from '../../../theme';

type Params = { type?: string; category?: string; from?: string };

/**
 * The booking flow. `?type=scheduled` and `?category=Plumber` fill in the first choices. `?from=`
 * continues the search of a request that did not work out. They only count when the flow opens.
 */
export default function BookLayout() {
  const { type, category, from } = useGlobalSearchParams<Params>();
  const { bookings, profile } = useCustomer();
  const request = bookings.find(({ id }) => id === from);
  return (
    <SearchProvider
      type={type === 'scheduled' ? 'scheduled' : 'urgent'}
      category={findCategory(category)?.name ?? null}
      address={profile.address}
      resumed={request ? resumeSearch(request) : null}
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.parchment },
        }}
      />
    </SearchProvider>
  );
}

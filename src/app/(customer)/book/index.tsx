import { router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { sampleWorkers } from '../../../data/workers';
import { SetupScreen } from '../../../screens/SetupScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { useSearch } from '../../../state/SearchProvider';
import { goBack } from '../../../utils/navigation';

export default function SetupRoute() {
  useLanguage();
  const { search, update } = useSearch();
  const { profile } = useCustomer();

  const startSearch = () => {
    const description = search.description.trim();
    if (search.type === 'urgent') {
      // BACKEND(matching): offers arrive one by one while workers respond.
      update({ description, offers: sampleWorkers });
      router.push('/book/offers');
    } else {
      update({ description, slot: null });
      router.push('/book/workers');
    }
  };

  return (
    <SetupScreen
      search={search}
      savedAddress={profile.address}
      onChange={update}
      onBack={goBack}
      onSearch={startSearch}
    />
  );
}

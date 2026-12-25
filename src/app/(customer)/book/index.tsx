import { router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { SetupScreen } from '../../../screens/SetupScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { useSearch } from '../../../state/SearchProvider';
import { goBack } from '../../../utils/navigation';
import { findUrgentWorkers } from '../../../utils/urgentWorkers';

export default function SetupRoute() {
  useLanguage();
  const { search, update } = useSearch();
  const { profile } = useCustomer();

  const startSearch = async () => {
    const description = search.description.trim();
    if (search.type === 'urgent') {
      const offers = await findUrgentWorkers(search.category);
      if (!offers) return;
      update({ description, offers });
      router.push(offers.length > 0 ? '/book/offers' : '/book/no-workers');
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

import { Redirect, router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { OffersScreen } from '../../../screens/OffersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { goBack, openTab } from '../../../utils/navigation';

export default function OffersRoute() {
  useLanguage();
  const { search, update, removeOffer } = useSearch();
  if (!search.category) return <Redirect href="/book" />;

  return (
    <OffersScreen
      search={search}
      onBack={goBack}
      onAccept={(worker) => {
        update({ worker });
        router.push('/book/negotiation');
      }}
      onReject={(worker) => {
        if (!removeOffer(worker)) router.replace('/book/no-workers');
      }}
      onCancel={() => openTab('home')}
    />
  );
}

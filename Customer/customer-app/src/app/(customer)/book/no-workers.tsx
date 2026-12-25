import { router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { NoWorkersScreen } from '../../../screens/NoWorkersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { useUnreadChatCount } from '../../../state/useChats';
import { openTab } from '../../../utils/navigation';
import { findUrgentWorkers } from '../../../utils/urgentWorkers';

export default function NoWorkersRoute() {
  useLanguage();
  const { search, update } = useSearch();
  return (
    <NoWorkersScreen
      unreadChats={useUnreadChatCount()}
      search={search}
      onTryAgain={async () => {
        const offers = await findUrgentWorkers(search.category);
        if (!offers || offers.length === 0) return;
        update({ offers });
        router.replace('/book/offers');
      }}
      onEdit={() => router.dismissTo('/book')}
      onCancel={() => openTab('home')}
      onTabPress={openTab}
    />
  );
}

import { router } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { sampleWorkers } from '../../../data/workers';
import { NoWorkersScreen } from '../../../screens/NoWorkersScreen';
import { useSearch } from '../../../state/SearchProvider';
import { useUnreadChatCount } from '../../../state/useChats';
import { openTab } from '../../../utils/navigation';

export default function NoWorkersRoute() {
  useLanguage();
  const { search, update } = useSearch();
  return (
    <NoWorkersScreen
      unreadChats={useUnreadChatCount()}
      search={search}
      onTryAgain={() => {
        update({ offers: sampleWorkers });
        router.replace('/book/offers');
      }}
      onEdit={() => router.dismissTo('/book')}
      onCancel={() => openTab('home')}
      onTabPress={openTab}
    />
  );
}

import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { HomeScreen } from '../../screens/HomeScreen';
import { useCustomer } from '../../state/CustomerProvider';
import { useUnreadChatCount } from '../../state/useChats';
import { useWorkers } from '../../state/useWorkers';
import { openNotifications, openSupport, openTab } from '../../utils/navigation';

/** Home has room for a few. "Find workers" shows all of them. */
const HOME_WORKERS = 4;

export default function HomeRoute() {
  useLanguage();
  const { unreadCount } = useCustomer();
  const { result } = useWorkers(null);
  return (
    <HomeScreen
      workers={
        result.status === 'found'
          ? result.workers.filter(({ online }) => online).slice(0, HOME_WORKERS)
          : []
      }
      notificationCount={unreadCount}
      unreadChats={useUnreadChatCount()}
      onBook={(type, category) => router.push({ pathname: '/book', params: { type, category } })}
      onFindWorkers={(typing) =>
        router.navigate({
          pathname: '/book/find',
          params: typing ? { typing: '1' } : {},
        })
      }
      onHowItWorks={() => router.navigate('/how-it-works')}
      onSupport={openSupport}
      onNotificationsPress={openNotifications}
      onTabPress={openTab}
    />
  );
}

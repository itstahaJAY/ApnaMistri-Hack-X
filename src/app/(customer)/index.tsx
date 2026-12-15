import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { sampleWorkers } from '../../data/workers';
import { HomeScreen } from '../../screens/HomeScreen';
import { useCustomer } from '../../state/CustomerProvider';
import { useUnreadChatCount } from '../../state/useChats';
import { openNotifications, openSupport, openTab } from '../../utils/navigation';

export default function HomeRoute() {
  useLanguage();
  const { unreadCount } = useCustomer();
  return (
    <HomeScreen
      workers={sampleWorkers}
      notificationCount={unreadCount}
      unreadChats={useUnreadChatCount()}
      onBook={(type, category) => router.push({ pathname: '/book', params: { type, category } })}
      onFindWorkers={(typing) =>
        router.navigate({ pathname: '/book/find', params: typing ? { typing: '1' } : {} })
      }
      onHowItWorks={() => router.navigate('/how-it-works')}
      onSupport={openSupport}
      onNotificationsPress={openNotifications}
      onTabPress={openTab}
    />
  );
}

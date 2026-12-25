import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { ChatsScreen } from '../../screens/ChatsScreen';
import { useChats } from '../../state/useChats';
import { useWorker } from '../../state/WorkerProvider';
import { openTab } from '../../utils/navigation';

export default function ChatsRoute() {
  useLanguage();
  const { unreadCount, newRequestCount } = useWorker();
  return (
    <ChatsScreen
      chats={useChats()}
      notificationCount={unreadCount}
      requestCount={newRequestCount}
      onOpen={({ path }) => router.navigate(path)}
      onNotificationsPress={() => router.navigate('/notifications')}
      onTabPress={openTab}
    />
  );
}

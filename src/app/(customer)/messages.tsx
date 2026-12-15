import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { MessagesScreen } from '../../screens/MessagesScreen';
import { useCustomer } from '../../state/CustomerProvider';
import { useChats, useUnreadChatCount } from '../../state/useChats';
import { openNotifications, openTab } from '../../utils/navigation';

export default function MessagesRoute() {
  useLanguage();
  const { unreadCount } = useCustomer();
  return (
    <MessagesScreen
      chats={useChats()}
      notificationCount={unreadCount}
      unreadChats={useUnreadChatCount()}
      onOpen={(chat) =>
        router.navigate(
          chat.kind === 'worker' ? `/booking/${chat.booking.id}` : `/support/${chat.query.id}`,
        )
      }
      onBook={() => openTab('home')}
      onNotificationsPress={openNotifications}
      onTabPress={openTab}
    />
  );
}

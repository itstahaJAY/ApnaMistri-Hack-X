import { useLanguage } from '../../i18n';
import { openLabel } from '../../data/bookingStatus';
import { NotificationsScreen } from '../../screens/NotificationsScreen';
import { useCustomer } from '../../state/CustomerProvider';
import { useUnreadChatCount } from '../../state/useChats';
import { useOpenNotification } from '../../state/useOpenNotification';
import { goBack, openTab } from '../../utils/navigation';

export default function NotificationsRoute() {
  useLanguage();
  const { bookings, notifications, markAllRead } = useCustomer();
  const openNotification = useOpenNotification();

  return (
    <NotificationsScreen
      notifications={notifications}
      unreadChats={useUnreadChatCount()}
      actionOf={({ targetId }) => openLabel(bookings.find(({ id }) => id === targetId))}
      onBack={goBack}
      onMarkAllRead={markAllRead}
      onOpen={(item) => openNotification(item)}
      onBook={() => openTab('home')}
      onTabPress={openTab}
    />
  );
}

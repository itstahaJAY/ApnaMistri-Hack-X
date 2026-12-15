import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { BookingsScreen } from '../../screens/BookingsScreen';
import { useCustomer } from '../../state/CustomerProvider';
import { useUnreadChatCount } from '../../state/useChats';
import { chooseAnotherWorker, openNotifications, openTab } from '../../utils/navigation';

export default function BookingsRoute() {
  useLanguage();
  const { bookings, unreadCount, markTargetRead, removeBooking } = useCustomer();
  return (
    <BookingsScreen
      bookings={bookings}
      notificationCount={unreadCount}
      unreadChats={useUnreadChatCount()}
      onOpenChat={({ id }) => router.push(`/booking/${id}`)}
      onChooseAnother={({ id }) => {
        markTargetRead(id);
        chooseAnotherWorker(id);
      }}
      onRemove={({ id }) => removeBooking(id)}
      onBook={() => openTab('home')}
      onNotificationsPress={openNotifications}
      onTabPress={openTab}
    />
  );
}

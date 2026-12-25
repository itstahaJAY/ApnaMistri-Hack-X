import { useLanguage } from '../../i18n';
import { isClosed } from '../../data/bookings';
import { ProfileScreen } from '../../screens/ProfileScreen';
import { useAuth } from '../../state/AuthProvider';
import { useCustomer } from '../../state/CustomerProvider';
import { useUnreadChatCount } from '../../state/useChats';
import { openNotifications, openSupport, openTab } from '../../utils/navigation';

export default function ProfileRoute() {
  useLanguage();
  const { profile, saveProfile, bookings, supportQueries, unreadCount } = useCustomer();
  const completed = bookings.filter(({ job }) => job.stage === 'completed').length;
  return (
    <ProfileScreen
      profile={profile}
      activeBookings={bookings.filter((booking) => !isClosed(booking)).length - completed}
      completedBookings={completed}
      supportQueries={supportQueries.length}
      notificationCount={unreadCount}
      unreadChats={useUnreadChatCount()}
      onSave={saveProfile}
      onOpenBookings={() => openTab('bookings')}
      onOpenSupport={openSupport}
      onLogout={useAuth().logout}
      onNotificationsPress={openNotifications}
      onTabPress={openTab}
    />
  );
}

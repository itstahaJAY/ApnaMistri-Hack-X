import { NotificationsScreen } from '../../screens/NotificationsScreen';
import { useOpenNotification } from '../../state/useOpenNotification';
import { useWorker } from '../../state/WorkerProvider';
import { goBack, openTab } from '../../utils/navigation';

export default function NotificationsRoute() {
  const { notifications, newRequestCount, markAllRead } = useWorker();

  return (
    <NotificationsScreen
      notifications={notifications}
      requestCount={newRequestCount}
      onBack={goBack}
      onMarkAllRead={markAllRead}
      onOpen={useOpenNotification()}
      onTabPress={openTab}
    />
  );
}

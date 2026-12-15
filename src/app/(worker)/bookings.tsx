import { router, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../i18n';
import type { Booking } from '../../data/bookings';
import { BookingsScreen } from '../../screens/BookingsScreen';
import { useBookingPeriods } from '../../state/useBookingPeriods';
import { useWorker } from '../../state/WorkerProvider';
import { openTab } from '../../utils/navigation';

const openJob = (booking: Booking) => router.navigate(`/job/${booking.id}`);

export default function BookingsRoute() {
  useLanguage();
  // `?period=past` opens the finished jobs.
  const { period } = useLocalSearchParams<{ period?: string }>();
  const { unreadCount, newRequestCount } = useWorker();

  return (
    <BookingsScreen
      bookings={useBookingPeriods()}
      initialPeriod={period === 'past' ? 'past' : 'upcoming'}
      notificationCount={unreadCount}
      requestCount={newRequestCount}
      onNotificationsPress={() => router.navigate('/notifications')}
      onMessageCustomer={openJob}
      onViewDetails={openJob}
      onTabPress={openTab}
    />
  );
}

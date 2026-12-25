import { Redirect, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { RequestSentScreen } from '../../../screens/RequestSentScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { openResponse, openTab } from '../../../utils/navigation';

export default function RequestSentRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { bookings } = useCustomer();

  const booking = bookings.find((item) => item.id === id);
  if (!booking) return <Redirect href="/bookings" />;

  return (
    <RequestSentScreen
      booking={booking}
      onOpenResponse={() => openResponse(booking, true)}
      onViewBookings={() => openTab('bookings')}
      onHome={() => openTab('home')}
    />
  );
}

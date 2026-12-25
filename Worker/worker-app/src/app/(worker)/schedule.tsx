import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { ScheduleScreen } from '../../screens/ScheduleScreen';
import { useWorker } from '../../state/WorkerProvider';
import { goBack, openTab } from '../../utils/navigation';

export default function ScheduleRoute() {
  useLanguage();
  const { availability, saveAvailability, bookings, sessionFor, newRequestCount } = useWorker();
  return (
    <ScheduleScreen
      availability={availability}
      bookings={bookings.filter(({ id }) => sessionFor(id).stage !== 'completed')}
      onSave={saveAvailability}
      onOpenBooking={({ id }) => router.navigate(`/job/${id}`)}
      onBack={goBack}
      requestCount={newRequestCount}
      onTabPress={openTab}
    />
  );
}

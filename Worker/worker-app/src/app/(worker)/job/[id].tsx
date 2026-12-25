import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

import { t, tDay, useLanguage } from '../../../i18n';
import { avatarOf } from '../../../data/profile';
import { JobChatScreen } from '../../../screens/JobChatScreen';
import { useReadOnFocus } from '../../../state/useReadOnFocus';
import { useWorker } from '../../../state/WorkerProvider';
import { formatPkr } from '../../../utils/format';
import { goBack } from '../../../utils/navigation';

export default function JobRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const worker = useWorker();
  useReadOnFocus(id);
  const booking = worker.bookings.find((item) => item.id === id);
  if (!booking) return <Redirect href="/bookings" />;

  return (
    <JobChatScreen
      booking={booking}
      session={worker.sessionFor(booking.id)}
      workerAvatar={avatarOf(worker.profile)}
      // A booking made in the app keeps its whole negotiation.
      messages={worker.requestSessions[booking.id]?.messages ?? []}
      onBack={goBack}
      onCall={() => router.navigate(`/call/${booking.id}`)}
      onShowInfo={() =>
        Alert.alert(
          `${t(booking.service)}: ${t(booking.job)}`,
          [
            `${tDay(booking.date)}, ${t(booking.time)}`,
            booking.location,
            t('Agreed price: {price}', {
              price: formatPkr(booking.agreedPricePkr),
            }),
          ].join('\n'),
        )
      }
      onSend={(text, image) => worker.sendMessage(booking.id, text, image)}
      onDepart={() => worker.depart(booking.id)}
      onArrive={() => worker.arrive(booking.id)}
      onRequestStart={() => worker.requestStart(booking.id)}
      onRequestCompletion={() => worker.requestCompletion(booking.id)}
    />
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Alert } from 'react-native';

import { t, tDay, useLanguage } from '../../../i18n';
import { isJobStage, sampleConversation } from '../../../data/job';
import { avatarOf } from '../../../data/profile';
import { JobChatScreen } from '../../../screens/JobChatScreen';
import { useReadOnFocus } from '../../../state/useReadOnFocus';
import { useWorker } from '../../../state/WorkerProvider';
import { formatPkr } from '../../../utils/format';
import { goBack } from '../../../utils/navigation';

export default function JobRoute() {
  useLanguage();
  // `?stage=arrived` opens the job at that stage, to review one state of the design.
  const { id, stage } = useLocalSearchParams<{ id: string; stage?: string }>();
  const worker = useWorker();
  const { openStage } = worker;
  const booking = worker.bookings.find((item) => item.id === id) ?? worker.bookings[0];
  useReadOnFocus(booking.id);

  useEffect(() => {
    if (isJobStage(stage)) openStage(booking.id, stage);
  }, [booking.id, stage, openStage]);

  return (
    <JobChatScreen
      booking={booking}
      session={worker.sessionFor(booking.id)}
      workerAvatar={avatarOf(worker.profile)}
      // A booking made in the app keeps its whole negotiation.
      messages={worker.requestSessions[booking.id]?.messages ?? sampleConversation(booking.id)}
      onBack={goBack}
      onCall={() => router.navigate(`/call/${booking.id}`)}
      onShowInfo={() =>
        Alert.alert(
          `${t(booking.service)}: ${t(booking.job)}`,
          [
            `${tDay(booking.date)}, ${t(booking.time)}`,
            booking.location,
            t('Agreed price: {price}', { price: formatPkr(booking.agreedPricePkr) }),
          ].join('\n'),
        )
      }
      onSend={(text, image) => worker.sendJobMessage(booking.id, text, image)}
      onDepart={() => worker.depart(booking.id)}
      onArrive={() => worker.arrive(booking.id)}
      onRequestStart={() => worker.requestStart(booking)}
      onRequestCompletion={() => worker.requestCompletion(booking)}
    />
  );
}

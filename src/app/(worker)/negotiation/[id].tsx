import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';

import { t, useLanguage } from '../../../i18n';
import { requestPath } from '../../../data/requests';
import { NegotiationScreen } from '../../../screens/NegotiationScreen';
import { useReadOnFocus } from '../../../state/useReadOnFocus';
import { useWorker } from '../../../state/WorkerProvider';
import { goBack } from '../../../utils/navigation';

export default function NegotiationRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const worker = useWorker();
  useReadOnFocus(id);

  const request = worker.requests.find((item) => item.id === id);
  if (!request) return <Redirect href="/requests" />;

  // There is no chat before "Interested", and a confirmed booking continues in the job chat.
  const session = worker.requestSessions[id];
  const { status } = session;
  if (status === 'new' || status === 'declined' || status === 'confirmed') {
    return <Redirect href={requestPath(id, status)} />;
  }

  return (
    <NegotiationScreen
      request={request}
      session={session}
      availability={worker.availability}
      findConflict={(slot) => worker.findConflict(slot, id)}
      onBack={goBack}
      onSend={(text, image) => worker.sendRequestMessage(id, text, image)}
      onAcceptOffer={() => worker.acceptOffer(id)}
      onSendOffer={(amountPkr) => worker.sendOffer(id, amountPkr)}
      onCannotAgree={() =>
        Alert.alert(t('End this negotiation?'), t('The chat will close without a booking.'), [
          { text: t('Keep negotiating'), style: 'cancel' },
          {
            text: t('Can’t agree'),
            style: 'destructive',
            onPress: () => worker.endNegotiation(id),
          },
        ])
      }
      onProposeTime={(slot) => worker.proposeTime(id, slot)}
      onAcceptNewTime={() => worker.acceptNewTime(id)}
      onAskForAnotherTime={() => worker.askForAnotherTime(id)}
      onContactSupport={() => router.navigate('/support')}
    />
  );
}

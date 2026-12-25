import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { hasChat } from '../../../data/bookings';
import { BookingChatScreen } from '../../../screens/BookingChatScreen';
import { RequestChatScreen } from '../../../screens/RequestChatScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { chooseAnotherWorker, goBack, openSupport } from '../../../utils/navigation';

/** Chat of a request the worker is interested in, or of a confirmed booking. */
export default function BookingChatRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const flow = useCustomer();

  const booking = flow.bookings.find((item) => item.id === id);
  if (!booking || !hasChat(booking)) return <Redirect href="/bookings" />;

  if (booking.status === 'confirmed') {
    return (
      <BookingChatScreen
        booking={booking}
        onBack={goBack}
        onCall={() => router.push(`/call/${id}`)}
        onSend={(text, image) => flow.sendMessage(id, text, image)}
        onConfirmStart={() => flow.confirmStart(id)}
        onNotYet={() => flow.refuseStart(id)}
        onConfirmCompletion={() => flow.confirmCompletion(id)}
        onRate={(rating) => flow.rateWorker(id, rating)}
      />
    );
  }
  return (
    <RequestChatScreen
      booking={booking}
      onBack={goBack}
      onSend={(text, image) => flow.sendMessage(id, text, image)}
      onAcceptOffer={() => flow.acceptOffer(id)}
      onSendOffer={(amountPkr) => flow.sendOffer(id, amountPkr)}
      onCannotAgree={() => flow.endNegotiation(id)}
      onAcceptTime={() => flow.acceptTime(id)}
      onNotYet={() => flow.refuseTime(id)}
      onProposeTime={(slot) => flow.proposeTime(id, slot)}
      onChooseAnother={() => chooseAnotherWorker(id)}
      onContactSupport={openSupport}
    />
  );
}

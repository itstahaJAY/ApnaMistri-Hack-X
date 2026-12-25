import { Redirect, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { CallScreen } from '../../../screens/CallScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { useCall } from '../../../state/useCall';
import { goBack } from '../../../utils/navigation';

/** Voice call with the worker of a booking; `?incoming=1` when they call. Leaving ends it. */
export default function CallRoute() {
  useLanguage();
  const { id, incoming } = useLocalSearchParams<{ id: string; incoming?: string }>();
  const { bookings } = useCustomer();
  const { status, seconds, muted, speakerOn, answer, toggleMute, toggleSpeaker } = useCall(
    incoming === '1',
  );

  const booking = bookings.find((item) => item.id === id);
  if (!booking) return <Redirect href="/bookings" />;

  return (
    <CallScreen
      name={booking.worker.name}
      avatar={booking.worker.avatar}
      status={status}
      seconds={seconds}
      muted={muted}
      speakerOn={speakerOn}
      onToggleMute={toggleMute}
      onToggleSpeaker={toggleSpeaker}
      onAnswer={answer}
      onEnd={goBack}
    />
  );
}

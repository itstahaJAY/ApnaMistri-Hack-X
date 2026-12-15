import { Redirect, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { CallScreen } from '../../../screens/CallScreen';
import { useCall } from '../../../state/useCall';
import { useWorker } from '../../../state/WorkerProvider';
import { goBack } from '../../../utils/navigation';

/** Voice call with the customer of a booking; `?incoming=1` when they call. Leaving ends it. */
export default function CallRoute() {
  useLanguage();
  const { id, incoming } = useLocalSearchParams<{ id: string; incoming?: string }>();
  const { bookings } = useWorker();
  const { status, seconds, muted, speakerOn, answer, toggleMute, toggleSpeaker } = useCall(
    incoming === '1',
  );

  const booking = bookings.find((item) => item.id === id);
  if (!booking) return <Redirect href="/chats" />;

  return (
    <CallScreen
      name={booking.customerName}
      avatar={booking.chatAvatar ?? booking.avatar}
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

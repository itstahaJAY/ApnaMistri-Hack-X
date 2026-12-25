import { Redirect, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { SupportChatScreen } from '../../../screens/SupportChatScreen';
import { useReadOnFocus } from '../../../state/useReadOnFocus';
import { useWorker } from '../../../state/WorkerProvider';
import { goBack } from '../../../utils/navigation';

export default function SupportChatRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { supportQueries, sendSupportMessage } = useWorker();
  useReadOnFocus(id);

  const query = supportQueries.find((item) => item.id === id);
  // There is no chat before Admin accepts the query.
  if (query?.status !== 'accepted') return <Redirect href="/support" />;

  return (
    <SupportChatScreen
      query={query}
      onBack={goBack}
      onSend={(text, image) => sendSupportMessage(id, text, image)}
    />
  );
}

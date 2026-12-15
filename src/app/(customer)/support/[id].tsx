import { Redirect, useLocalSearchParams } from 'expo-router';

import { useLanguage } from '../../../i18n';
import { SupportChatScreen } from '../../../screens/SupportChatScreen';
import { useCustomer } from '../../../state/CustomerProvider';
import { goBack } from '../../../utils/navigation';

export default function SupportChatRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { supportQueries, sendSupportMessage } = useCustomer();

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

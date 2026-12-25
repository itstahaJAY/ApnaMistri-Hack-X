import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { t, useLanguage } from '../../../i18n';
import { requestPath } from '../../../data/requests';
import { BookingRequestScreen } from '../../../screens/BookingRequestScreen';
import { useReadOnFocus } from '../../../state/useReadOnFocus';
import { useWorker } from '../../../state/WorkerProvider';
import { goBack, openTab } from '../../../utils/navigation';

export default function BookingRequestRoute() {
  useLanguage();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { requests, requestSessions, newRequestCount, showInterest, declineRequest } = useWorker();
  useReadOnFocus(id);

  const request = requests.find((item) => item.id === id);
  const status = request && requestSessions[request.id].status;
  if (status && status !== 'new' && status !== 'declined') {
    return <Redirect href={requestPath(id, status)} />;
  }

  return (
    <BookingRequestScreen
      request={request && status === 'new' ? request : null}
      emptyText={
        status === 'declined'
          ? t('You declined this request. The customer has been notified.')
          : t('This request is no longer available.')
      }
      requestCount={newRequestCount}
      onBack={goBack}
      // Opens the negotiation through the redirect above.
      onInterested={() => showInterest(id)}
      onNotInterested={() => {
        declineRequest(id);
        goBack();
      }}
      onTabPress={(tab) => (tab === 'requests' ? router.dismissTo('/requests') : openTab(tab))}
    />
  );
}

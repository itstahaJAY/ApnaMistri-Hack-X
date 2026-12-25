import { router } from 'expo-router';

import { useLanguage } from '../../i18n';
import { requestPath, type RequestStatus } from '../../data/requests';
import { RequestsScreen } from '../../screens/RequestsScreen';
import { useWorker } from '../../state/WorkerProvider';
import { goBack, openTab } from '../../utils/navigation';

/** Confirmed requests move to Bookings; declined and ended ones are closed. */
const OPEN: readonly RequestStatus[] = ['new', 'negotiating', 'priceAgreed'];

export default function RequestsRoute() {
  useLanguage();
  const { requests, requestSessions } = useWorker();
  return (
    <RequestsScreen
      items={requests
        .map((request) => ({ request, session: requestSessions[request.id] }))
        .filter(({ session }) => OPEN.includes(session.status))}
      onBack={goBack}
      onOpen={(id) => router.navigate(requestPath(id, requestSessions[id].status))}
      onTabPress={openTab}
    />
  );
}

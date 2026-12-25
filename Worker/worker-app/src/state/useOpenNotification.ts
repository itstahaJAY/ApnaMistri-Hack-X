import { router } from 'expo-router';

import type { AppNotification } from '../data/notifications';
import { requestPath } from '../data/requests';
import { useWorker } from './WorkerProvider';

/** Marks a notification as read and opens the request, job or support chat. */
export function useOpenNotification() {
  const { requestSessions, markRead } = useWorker();

  return ({ id, kind, targetId }: AppNotification) => {
    markRead(id);
    switch (kind) {
      case 'scheduledRequest':
      case 'urgentRequest':
      case 'counteroffer':
      case 'priceAgreed':
      case 'bookingConfirmed':
      case 'schedulePending':
      case 'requestEnded':
        // The request may have moved on since the notification was sent.
        return router.navigate(requestPath(targetId, requestSessions[targetId].status));
      case 'message':
        // It can be about a request that is not a job yet.
        return router.navigate(
          requestPath(targetId, requestSessions[targetId]?.status ?? 'confirmed'),
        );
      case 'scheduleAccepted':
      case 'jobStarted':
      case 'jobConfirmed':
        return router.navigate(`/job/${targetId}`);
      case 'supportAccepted':
      case 'supportMessage':
        return router.navigate(`/support/${targetId}`);
    }
  };
}

import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { useWorker } from './WorkerProvider';

/** Marks the notifications about a request, booking or support query as read while its screen is open. */
export function useReadOnFocus(targetId: string) {
  const { markTargetRead, notifications } = useWorker();
  const hasUnread = notifications.some((item) => item.unread && item.targetId === targetId);
  useFocusEffect(
    useCallback(() => {
      if (hasUnread) markTargetRead(targetId);
    }, [hasUnread, markTargetRead, targetId]),
  );
}

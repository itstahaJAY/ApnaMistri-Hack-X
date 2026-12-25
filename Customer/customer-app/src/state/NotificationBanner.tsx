import { usePathname } from 'expo-router';
import { useEffect } from 'react';

import { AlertBanner } from '../components/AlertBanner';
import { useCustomer } from './CustomerProvider';
import { useOpenNotification } from './useOpenNotification';

/** Chats with a worker and with Admin Support. */
const CHAT_PATH = /^\/(?:booking|support)\/(.+)$/;

/**
 * Shows what a worker or Admin just did as a banner. Notifications are read once the chat they are
 * about is open. The list of notifications needs no banner, and during a call it waits until the call ends.
 */
export function NotificationBanner() {
  const { alert, notifications, dismissAlert, markTargetRead } = useCustomer();
  const openNotification = useOpenNotification();
  const pathname = usePathname();

  const openId = CHAT_PATH.exec(pathname)?.[1];
  const hasUnread = notifications.some((item) => item.unread && item.targetId === openId);
  useEffect(() => {
    if (openId && hasUnread) markTargetRead(openId);
  }, [openId, hasUnread, markTargetRead]);

  const inList = alert !== null && pathname === '/notifications';
  useEffect(() => {
    if (inList) dismissAlert();
  }, [inList, dismissAlert]);

  if (!alert || inList || alert.targetId === openId || pathname.startsWith('/call/')) return null;

  return (
    <AlertBanner
      key={alert.id}
      alert={alert}
      onOpen={(item) => openNotification(item, pathname.startsWith('/request-sent/'))}
      onDismiss={dismissAlert}
    />
  );
}

import { usePathname } from 'expo-router';

import { AlertBanner } from '../components/AlertBanner';
import { useIncomingCalls } from './useIncomingCalls';
import { useOpenNotification } from './useOpenNotification';
import { useWorker } from './WorkerProvider';

/**
 * Shows the newest notification as a banner, unless its chat is already open. During a
 * call it waits until the call has ended.
 */
export function WorkerAlerts() {
  const { alert, dismissAlert } = useWorker();
  const open = useOpenNotification();
  const pathname = usePathname();
  useIncomingCalls();

  if (!alert || pathname.startsWith('/call/') || pathname.endsWith(`/${alert.targetId}`))
    return null;
  return <AlertBanner key={alert.id} alert={alert} onOpen={open} onDismiss={dismissAlert} />;
}

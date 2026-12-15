import { router } from 'expo-router';

import type { AppTab } from '../components/TabBar';

/** Returns to the previous screen, or to Home when there is none. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Opens a main tab. */
export function openTab(tab: AppTab) {
  switch (tab) {
    case 'bookings':
      return router.dismissTo('/bookings');
    case 'requests':
      return router.navigate('/requests');
    case 'profile':
      return router.navigate('/edit-profile');
    case 'home':
      return router.dismissTo('/');
    case 'chats':
      return router.navigate('/chats');
  }
}

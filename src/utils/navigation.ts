import { router } from 'expo-router';

import type { MainTab } from '../components/BottomTabBar';
import type { Booking } from '../data/bookings';

/** Returns to the previous screen, or to Home when there is none. */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Opens a main tab. */
export function openTab(tab: MainTab) {
  switch (tab) {
    case 'home':
      return router.dismissTo('/');
    case 'bookings':
    case 'messages':
    case 'profile':
      // Opened from Home it goes on top, so Back returns to Home. Elsewhere it closes the flow.
      return router.canGoBack() ? router.dismissTo(`/${tab}`) : router.navigate(`/${tab}`);
  }
}

export const openNotifications = () => router.navigate('/notifications');
/** 24/7 Support: the form at first, then the queries already raised. */
export const openSupport = () => router.navigate('/support');

/**
 * Reopens the search of a request that did not work out, at its results. `declined` first tells the
 * customer that the worker declined.
 */
export function chooseAnotherWorker(bookingId: string, declined = false) {
  // Closes everything that is open first, so Back leads to the Bookings tab and then Home.
  router.dismissTo('/');
  router.push('/bookings');
  router.push({
    pathname: '/book/workers',
    params: { from: bookingId, ...(declined && { declined: '1' }) },
  });
}

/** Opens what the customer has to answer after the worker responded. */
export function openResponse({ id, status }: Booking, fromRequestSent: boolean) {
  if (status === 'declined') chooseAnotherWorker(id, true);
  // "Request sent" is out of date now, so Back should not return to it.
  else if (fromRequestSent) router.replace(`/booking/${id}`);
  else router.navigate(`/booking/${id}`);
}

import { Stack } from 'expo-router';

import { CustomerProvider } from '../../state/CustomerProvider';
import { NotificationBanner } from '../../state/NotificationBanner';
import { colors } from '../../theme';

/** Every screen in this folder needs a customer who is logged in, see the root layout. */
export default function CustomerLayout() {
  return (
    <CustomerProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.parchment },
        }}
      >
        {/* Only End Call leaves a call, not an accidental swipe. */}
        <Stack.Screen name="call/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
      <NotificationBanner />
    </CustomerProvider>
  );
}

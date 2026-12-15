import { Stack } from 'expo-router';

import { WorkerAlerts } from '../../state/WorkerAlerts';
import { WorkerProvider } from '../../state/WorkerProvider';
import { colors } from '../../theme';

/** Every screen in this folder needs an approved worker, see the root layout. */
export default function WorkerLayout() {
  return (
    <WorkerProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.parchment },
        }}
      >
        {/* Only End Call leaves a call, not an accidental swipe. */}
        <Stack.Screen name="call/[id]" options={{ animation: 'fade', gestureEnabled: false }} />
      </Stack>
      <WorkerAlerts />
    </WorkerProvider>
  );
}

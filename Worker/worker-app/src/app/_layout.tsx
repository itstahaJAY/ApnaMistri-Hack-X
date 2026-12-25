import {
  InterTight_400Regular,
  InterTight_500Medium,
  InterTight_600SemiBold,
  InterTight_700Bold,
  useFonts,
} from '@expo-google-fonts/inter-tight';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';

import { AuthProvider, useAuth } from '../state/AuthProvider';
import { colors } from '../theme';

const splash = <View style={{ flex: 1, backgroundColor: colors.green }} />;

/** Opens the worker screens only for a logged-in, approved worker. */
function RootNavigator() {
  const { restoring, signedIn, sessionEnd } = useAuth();
  if (restoring) return splash;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.parchment },
      }}
    >
      {/* A worker whose session ended goes straight to Login. */}
      <Stack.Protected guard={signedIn} redirectTo={sessionEnd ? 'login' : 'welcome'}>
        <Stack.Screen name="(worker)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo="(worker)">
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    InterTight_400Regular,
    InterTight_500Medium,
    InterTight_600SemiBold,
    InterTight_700Bold,
  });

  if (!fontsLoaded && !fontError) return splash;

  return (
    <AuthProvider>
      <StatusBar style="light" />
      <RootNavigator />
    </AuthProvider>
  );
}

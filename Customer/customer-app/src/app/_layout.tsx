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

/** Opens the app only for a customer who is logged in. */
function RootNavigator() {
  const { restoring, signedIn, expired } = useAuth();
  if (restoring) return splash;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.parchment },
      }}
    >
      {/* A customer whose session ended goes straight to Login. */}
      <Stack.Protected guard={signedIn} redirectTo={expired ? 'login' : 'welcome'}>
        <Stack.Screen name="(customer)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo="(customer)">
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

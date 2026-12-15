import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler } from 'react-native';

import { useLanguage } from '../i18n';
import { WelcomeScreen } from '../screens/WelcomeScreen';
import { openRegistration } from '../utils/openRegistration';

/** The registration website returns to the app with `amcustomer://welcome?from=registration`. */
export default function WelcomeRoute() {
  useLanguage();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [openedWebsite, setOpenedWebsite] = useState(false);
  const [continued, setContinued] = useState(false);
  const backFromRegistration = openedWebsite || from === 'registration';

  // Android's back button first returns to Continue, then leaves the app.
  useFocusEffect(
    useCallback(() => {
      if (!continued || backFromRegistration) return;
      const listener = BackHandler.addEventListener('hardwareBackPress', () => {
        setContinued(false);
        return true;
      });
      return () => listener.remove();
    }, [continued, backFromRegistration]),
  );

  return (
    <WelcomeScreen
      // Someone back from the website sees Login right away.
      choosing={continued || backFromRegistration}
      backFromRegistration={backFromRegistration}
      onContinue={() => setContinued(true)}
      onLogin={() => router.navigate('/login')}
      onRegister={async () => {
        if (await openRegistration()) setOpenedWebsite(true);
      }}
    />
  );
}

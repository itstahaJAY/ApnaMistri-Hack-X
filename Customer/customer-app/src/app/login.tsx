import { router } from 'expo-router';
import { useState } from 'react';

import { t, useLanguage } from '../i18n';
import { LoginScreen } from '../screens/LoginScreen';
import { useAuth } from '../state/AuthProvider';

const ERRORS = {
  invalidCredentials: 'Wrong email or password. Please try again.',
  tooManyAttempts: 'Too many attempts. Please wait a few minutes and try again.',
  offline: 'Could not connect. Check your internet and try again.',
};

export default function LoginRoute() {
  useLanguage();
  const { login, expired, clearExpired } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Once the customer is signed in, the root layout opens Home by itself.
  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await login(identifier, password);
    setBusy(false);
    if (result !== 'signedIn') setError(t(ERRORS[result]));
  };

  return (
    <LoginScreen
      identifier={identifier}
      password={password}
      onChangeIdentifier={setIdentifier}
      onChangePassword={setPassword}
      notice={expired ? t('Your session has ended. Please log in again.') : null}
      error={error}
      busy={busy}
      onSubmit={submit}
      onBack={() => {
        clearExpired();
        if (router.canGoBack()) router.back();
        else router.replace('/welcome');
      }}
    />
  );
}

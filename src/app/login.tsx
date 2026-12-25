import { router } from 'expo-router';
import { useState } from 'react';

import { t, useLanguage } from '../i18n';
import { AccountStatusScreen } from '../screens/AccountStatusScreen';
import { LoginScreen } from '../screens/LoginScreen';
import type { Restriction } from '../services/auth';
import { useAuth } from '../state/AuthProvider';
import { openRegistration } from '../utils/openRegistration';

const ERRORS = {
  invalidCredentials: 'Wrong email, username or password. Please try again.',
  tooManyAttempts: 'Too many attempts. Please wait a few minutes and try again.',
  offline: 'Could not connect. Check your internet and try again.',
};

/** Login, and the account status when the worker is not let in. */
export default function LoginRoute() {
  useLanguage();
  const { login, sessionEnd, clearSessionEnd } = useAuth();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [restriction, setRestriction] = useState<Restriction | null>(
    sessionEnd?.kind === 'restricted' ? sessionEnd.restriction : null,
  );

  // Once the worker is signed in, the root layout opens Home by itself.
  const submit = async () => {
    setBusy(true);
    setError(null);
    const result = await login(identifier, password);
    setBusy(false);
    if (result.kind === 'restricted') setRestriction(result.restriction);
    else if (result.kind !== 'signedIn') setError(t(ERRORS[result.kind]));
  };

  if (restriction) {
    return (
      <AccountStatusScreen
        restriction={restriction}
        onCheckAgain={password ? submit : null}
        checking={busy}
        error={error}
        onOpenWebsite={openRegistration}
        onBack={() => {
          setRestriction(null);
          setError(null);
        }}
      />
    );
  }
  return (
    <LoginScreen
      identifier={identifier}
      password={password}
      onChangeIdentifier={setIdentifier}
      onChangePassword={setPassword}
      notice={
        sessionEnd?.kind === 'expired' ? t('Your session has ended. Please log in again.') : null
      }
      error={error}
      busy={busy}
      onSubmit={submit}
      onBack={() => {
        clearSessionEnd();
        if (router.canGoBack()) router.back();
        else router.replace('/welcome');
      }}
    />
  );
}

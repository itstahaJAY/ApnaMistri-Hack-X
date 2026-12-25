import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Alert, AppState } from 'react-native';

import { NO_PROFILE, type CustomerProfile } from '../data/profile';
import { t } from '../i18n';
import { setAccessToken, setRenewSession } from '../services/api';
import { authApi, type Session } from '../services/auth';
import {
  clearSaved,
  readSaved,
  saveProfile as keepProfile,
  saveSession,
} from '../services/auth/sessionStore';
import { syncProfile } from '../services/profile';

/** The session is renewed this long before its access token stops working. */
const RENEW_BEFORE_MS = 60 * 1000;
const CHECK_EVERY_MS = 15 * 1000;

export type LoginOutcome = 'signedIn' | 'invalidCredentials' | 'tooManyAttempts' | 'offline';

type AuthState = {
  /** The saved session is still being checked. */
  restoring: boolean;
  signedIn: boolean;
  /**
   * The customer was logged out without asking for it. Kept until they log in again or leave Login:
   * the root layout opens Login for it.
   */
  expired: boolean;
  clearExpired: () => void;
  login: (identifier: string, password: string) => Promise<LoginOutcome>;
  logout: () => void;
  /** Stays after a logout until the next login, because the screens still show it as they close. */
  profile: CustomerProfile;
  /** Shows the changes at once, and takes them back with a message when they cannot be saved. */
  saveProfile: (profile: CustomerProfile) => void;
  /** Loads the profile again. */
  refreshProfile: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [restoring, setRestoring] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState(NO_PROFILE);
  const [expired, setExpired] = useState(false);
  /** The latest session, so an answer that arrives after a logout is ignored. */
  const latest = useRef<Session | null>(null);
  const renewing = useRef<Promise<void> | null>(null);

  const showProfile = useCallback((next: CustomerProfile) => {
    setProfile(next);
    void keepProfile(next);
  }, []);
  const start = useCallback(
    (next: Session, nextProfile: CustomerProfile) => {
      latest.current = next;
      setAccessToken(next.accessToken);
      setSession(next);
      setExpired(false);
      showProfile(nextProfile);
      void saveSession(next);
    },
    [showProfile],
  );
  const end = useCallback((hasExpired: boolean) => {
    latest.current = null;
    setAccessToken(null);
    setSession(null);
    setExpired(hasExpired);
    void clearSaved();
  }, []);

  /** Without a connection the customer stays logged in, and the next check tries again. */
  const renew = useCallback(
    (current: Session) => {
      const work = async () => {
        try {
          const result = await authApi.renew(current.refreshToken);
          if (latest.current !== current) return;
          if (result.kind === 'signedIn') start(result.session, result.profile);
          else end(true);
        } catch {
          // The server could not be reached.
        } finally {
          renewing.current = null;
        }
      };
      renewing.current ??= work();
      return renewing.current;
    },
    [end, start],
  );

  // A call that is refused because the access token ended renews the session by itself.
  useEffect(() => {
    setRenewSession(async () => {
      if (latest.current) await renew(latest.current);
    });
  }, [renew]);

  // The session is checked before Home opens, so an expired one never shows it.
  useEffect(() => {
    let active = true;
    const restore = async () => {
      const saved = await readSaved();
      if (!active) return;
      if (saved) {
        latest.current = saved.session;
        setAccessToken(saved.session.accessToken);
        setProfile(saved.profile);
        await renew(saved.session);
        if (!active) return;
        setSession(latest.current);
      }
      setRestoring(false);
    };
    void restore();
    return () => {
      active = false;
    };
  }, [renew]);

  useEffect(() => {
    if (!session || restoring) return;
    const check = () => {
      if (Date.now() >= session.expiresAt - RENEW_BEFORE_MS) void renew(session);
    };
    const timer = setInterval(check, CHECK_EVERY_MS);
    // Timers stop in the background, so look again when the customer returns.
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [session, restoring, renew]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<LoginOutcome> => {
      try {
        const result = await authApi.login(identifier, password);
        if (result.kind === 'signedIn') start(result.session, result.profile);
        return result.kind;
      } catch {
        return 'offline';
      }
    },
    [start],
  );
  const logout = useCallback(() => {
    const token = latest.current?.refreshToken;
    end(false);
    // Logging out on this phone never waits for the server.
    if (token) authApi.logout(token).catch(() => {});
  }, [end]);
  const clearExpired = useCallback(() => setExpired(false), []);

  const refreshProfile = useCallback(() => {
    syncProfile().then(
      (saved) => latest.current && showProfile(saved),
      () => {},
    );
  }, [showProfile]);
  const saveProfile = useCallback(
    async (changed: CustomerProfile) => {
      setProfile(changed);
      try {
        const saved = await syncProfile(changed);
        if (latest.current) showProfile(saved);
      } catch {
        if (!latest.current) return;
        setProfile(profile);
        Alert.alert(
          t('Changes not saved'),
          t('Your changes could not be saved. Check your internet and try again.'),
        );
      }
    },
    [profile, showProfile],
  );

  const value = useMemo<AuthState>(
    () => ({
      restoring,
      signedIn: session !== null,
      expired,
      clearExpired,
      login,
      logout,
      profile,
      saveProfile,
      refreshProfile,
    }),
    [
      restoring,
      session,
      expired,
      clearExpired,
      login,
      logout,
      profile,
      saveProfile,
      refreshProfile,
    ],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const state = use(AuthContext);
  if (!state) throw new Error('useAuth must be used inside AuthProvider');
  return state;
}

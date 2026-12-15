import { createContext, use, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';

import { authApi, type Session } from '../services/auth';
import { clearSession, readSession, saveSession } from '../services/auth/sessionStore';

/** The session is renewed this long before its access token stops working. */
const RENEW_BEFORE_MS = 60 * 1000;
const CHECK_EVERY_MS = 15 * 1000;

export type LoginOutcome = 'signedIn' | 'invalidCredentials' | 'offline';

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
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [restoring, setRestoring] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [expired, setExpired] = useState(false);
  /** The latest session, so an answer that arrives after a logout is ignored. */
  const latest = useRef<Session | null>(null);
  const renewing = useRef(false);

  const start = useCallback((next: Session) => {
    latest.current = next;
    setSession(next);
    setExpired(false);
    void saveSession(next);
  }, []);
  const end = useCallback((hasExpired: boolean) => {
    latest.current = null;
    setSession(null);
    setExpired(hasExpired);
    void clearSession();
  }, []);

  /** Without a connection the customer stays logged in, and the next check tries again. */
  const renew = useCallback(
    async (current: Session) => {
      if (renewing.current) return;
      renewing.current = true;
      try {
        const result = await authApi.renew(current.refreshToken);
        if (latest.current !== current) return;
        if (result.kind === 'signedIn') start(result.session);
        else end(true);
      } catch {
        // The server could not be reached.
      } finally {
        renewing.current = false;
      }
    },
    [end, start],
  );

  // The session is checked before Home opens, so an expired one never shows it.
  useEffect(() => {
    let active = true;
    const restore = async () => {
      const saved = await readSession();
      if (!active) return;
      if (saved) {
        latest.current = saved;
        await renew(saved);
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
        if (result.kind === 'signedIn') start(result.session);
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

  const value = useMemo<AuthState>(
    () => ({ restoring, signedIn: session !== null, expired, clearExpired, login, logout }),
    [restoring, session, expired, clearExpired, login, logout],
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const state = use(AuthContext);
  if (!state) throw new Error('useAuth must be used inside AuthProvider');
  return state;
}

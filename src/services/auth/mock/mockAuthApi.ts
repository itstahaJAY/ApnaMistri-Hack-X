import type { AuthApi, Session } from '../types';
import { demoAccounts, type DemoAccount } from './demoAccounts';

/**
 * BACKEND(auth), demo only: plays the server. Nothing outside this folder knows about it, so
 * replacing it only means changing `../index.ts`.
 */
const REPLY_MS = 700;
const ACCESS_MS = 15 * 60 * 1000;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;

const reply = () => new Promise<void>((resolve) => setTimeout(resolve, REPLY_MS));

/** A real token cannot be read like this: here it carries the account and its end. */
const createSession = ({ username }: DemoAccount, endsAt: number): Session => ({
  accessToken: `mock-access.${username}.${Date.now()}`,
  refreshToken: `mock-refresh.${username}.${endsAt}`,
  expiresAt: Math.min(Date.now() + ACCESS_MS, endsAt),
});

export const mockAuthApi: AuthApi = {
  async login(identifier, password) {
    await reply();
    const name = identifier.trim().toLowerCase();
    const account = demoAccounts.find(
      (item) => (item.username === name || item.email === name) && item.password === password,
    );
    if (!account) return { kind: 'invalidCredentials' };
    const endsAt = Date.now() + (account.sessionMs ?? SESSION_MS);
    return { kind: 'signedIn', session: createSession(account, endsAt) };
  },

  async renew(refreshToken) {
    await reply();
    const [, username, endsAt] = refreshToken.split('.');
    const account = demoAccounts.find((item) => item.username === username);
    if (!account || Number(endsAt) <= Date.now()) return { kind: 'expired' };
    // Every renewal starts a new 30 days, except for the account that shows the expiry.
    const nextEnd = account.sessionMs ? Number(endsAt) : Date.now() + SESSION_MS;
    return { kind: 'signedIn', session: createSession(account, nextEnd) };
  },

  async logout() {
    await reply();
  },
};

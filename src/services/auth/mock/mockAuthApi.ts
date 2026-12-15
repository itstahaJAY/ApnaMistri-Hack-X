import type { AuthApi, Restriction, Session } from '../types';
import { demoAccounts, type DemoAccount } from './demoAccounts';

/**
 * BACKEND(auth), demo only: plays the server and the admin dashboard. Nothing outside this
 * folder knows about it, so replacing it only means changing `../index.ts`.
 */
const REPLY_MS = 700;
const ACCESS_MS = 15 * 60 * 1000;
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;
/** Admin "approves" the pending account this long after its first login. */
const DEMO_APPROVAL_MS = 20 * 1000;

const reply = () => new Promise<void>((resolve) => setTimeout(resolve, REPLY_MS));

/** A real token cannot be read like this: here it carries the account and its end. */
const createSession = ({ username }: DemoAccount, endsAt: number): Session => ({
  accessToken: `mock-access.${username}.${Date.now()}`,
  refreshToken: `mock-refresh.${username}.${endsAt}`,
  expiresAt: Math.min(Date.now() + ACCESS_MS, endsAt),
});

const firstLogins = new Map<string, number>();

function restrictionOf({ username, status, reason }: DemoAccount): Restriction | null {
  if (status === 'approved') return null;
  if (status === 'pending') {
    const since = firstLogins.get(username) ?? Date.now();
    firstLogins.set(username, since);
    if (Date.now() - since >= DEMO_APPROVAL_MS) return null;
  }
  return { status, reason: reason ?? null };
}

export const mockAuthApi: AuthApi = {
  async login(identifier, password) {
    await reply();
    const name = identifier.trim().toLowerCase();
    const account = demoAccounts.find(
      (item) => (item.username === name || item.email === name) && item.password === password,
    );
    if (!account) return { kind: 'invalidCredentials' };
    const restriction = restrictionOf(account);
    if (restriction) return { kind: 'restricted', restriction };
    const endsAt = Date.now() + (account.sessionMs ?? SESSION_MS);
    return { kind: 'signedIn', session: createSession(account, endsAt) };
  },

  async renew(refreshToken) {
    await reply();
    const [, username, endsAt] = refreshToken.split('.');
    const account = demoAccounts.find((item) => item.username === username);
    if (!account || Number(endsAt) <= Date.now()) return { kind: 'expired' };
    // The pending account only has a session once it was approved.
    const restriction = account.status === 'pending' ? null : restrictionOf(account);
    if (restriction) return { kind: 'restricted', restriction };
    // Every renewal starts a new 30 days, except for the account that shows the expiry.
    const nextEnd = account.sessionMs ? Number(endsAt) : Date.now() + SESSION_MS;
    return { kind: 'signedIn', session: createSession(account, nextEnd) };
  },

  async logout() {
    await reply();
  },
};

import { call } from '../api';
import type { AuthApi, LoginResult, RenewResult } from './types';

/** The server says how long the access token works. The clock of this phone counts from there. */
function received<Result extends LoginResult | RenewResult>(answer: Result): Result {
  if (answer.kind !== 'signedIn') return answer;
  const { expiresInMs, ...tokens } = answer.session as unknown as {
    accessToken: string;
    refreshToken: string;
    expiresInMs: number;
  };
  return { ...answer, session: { ...tokens, expiresAt: Date.now() + expiresInMs } };
}

/** The accounts on the server: Server/accounts.mjs. */
export const authApi: AuthApi = {
  async login(identifier, password) {
    const body = { role: 'customer', identifier, password };
    const { status, data } = await call<LoginResult>('/auth/login', { body });
    if (status === 429) return { kind: 'tooManyAttempts' };
    if (status !== 200) throw new Error(`The server answered ${status}`);
    return received(data);
  },
  async renew(refreshToken) {
    const { status, data } = await call<RenewResult>('/auth/renew', { body: { refreshToken } });
    if (status !== 200) throw new Error(`The server answered ${status}`);
    return received(data);
  },
  async logout(refreshToken) {
    await call('/auth/logout', { body: { refreshToken } });
  },
};

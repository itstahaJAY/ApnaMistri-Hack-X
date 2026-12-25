import type { CustomerProfile } from '../../data/profile';

export type Session = {
  accessToken: string;
  refreshToken: string;
  /** When the access token stops working, in ms. */
  expiresAt: number;
};

export type LoginResult =
  | { kind: 'signedIn'; session: Session; profile: CustomerProfile }
  | { kind: 'invalidCredentials' }
  | { kind: 'tooManyAttempts' };

export type RenewResult =
  | { kind: 'signedIn'; session: Session; profile: CustomerProfile }
  | { kind: 'expired' };

/**
 * What the app needs from the authentication backend. The server decides every result. Each call
 * rejects when the server cannot be reached, also after a timeout.
 */
export type AuthApi = {
  login: (identifier: string, password: string) => Promise<LoginResult>;
  /** Checks the account again and replaces the session. */
  renew: (refreshToken: string) => Promise<RenewResult>;
  /** Makes the session useless on the server. */
  logout: (refreshToken: string) => Promise<void>;
};

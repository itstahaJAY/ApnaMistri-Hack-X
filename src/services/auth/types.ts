export type Session = {
  accessToken: string;
  refreshToken: string;
  /** When the access token stops working, in ms. */
  expiresAt: number;
};

export type LoginResult = { kind: 'signedIn'; session: Session } | { kind: 'invalidCredentials' };

export type RenewResult = { kind: 'signedIn'; session: Session } | { kind: 'expired' };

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

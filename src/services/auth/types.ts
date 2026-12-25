import type { WorkerProfile } from '../../data/profile';

/** Set by Admin. Only an approved worker can use the app. */
export type AccountStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

/** Why a worker with correct credentials is not let in. */
export type Restriction = {
  status: Exclude<AccountStatus, 'approved'>;
  /** What Admin wrote, for example why the CNIC was rejected. */
  reason: string | null;
};

export type Session = {
  accessToken: string;
  refreshToken: string;
  /** When the access token stops working, in ms. */
  expiresAt: number;
};

export type LoginResult =
  | { kind: 'signedIn'; session: Session; profile: WorkerProfile }
  | { kind: 'restricted'; restriction: Restriction }
  | { kind: 'invalidCredentials' }
  | { kind: 'tooManyAttempts' };

export type RenewResult =
  | { kind: 'signedIn'; session: Session; profile: WorkerProfile }
  | { kind: 'restricted'; restriction: Restriction }
  | { kind: 'expired' };

/**
 * What the app needs from the authentication backend. The server decides every result.
 * Each call rejects when the server cannot be reached, also after a timeout.
 */
export type AuthApi = {
  login: (identifier: string, password: string) => Promise<LoginResult>;
  /** Checks the account again and replaces the session. */
  renew: (refreshToken: string) => Promise<RenewResult>;
  /** Makes the session useless on the server. */
  logout: (refreshToken: string) => Promise<void>;
};

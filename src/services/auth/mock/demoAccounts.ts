import type { AccountStatus } from '../types';

export type DemoAccount = {
  username: string;
  email: string;
  password: string;
  status: AccountStatus;
  reason?: string;
  /** How long this account stays logged in. 30 days when not set. */
  sessionMs?: number;
};

/** Made-up accounts for trying every login result. They exist only in the mock. */
export const demoAccounts: DemoAccount[] = [
  {
    username: 'approved',
    email: 'approved@demo.test',
    password: 'demo1234',
    status: 'approved',
  },
  {
    // Approved by itself a short while after the first login, see DEMO_APPROVAL_MS.
    username: 'pending',
    email: 'pending@demo.test',
    password: 'demo1234',
    status: 'pending',
  },
  {
    username: 'rejected',
    email: 'rejected@demo.test',
    password: 'demo1234',
    status: 'rejected',
    reason: 'CNIC front photo was blurry. Please upload a clear photo.',
  },
  {
    username: 'suspended',
    email: 'suspended@demo.test',
    password: 'demo1234',
    status: 'suspended',
  },
  {
    // Logged out by itself after a minute, to show an expired session.
    username: 'expiring',
    email: 'expiring@demo.test',
    password: 'demo1234',
    status: 'approved',
    sessionMs: 60 * 1000,
  },
];

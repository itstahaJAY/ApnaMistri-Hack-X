export type DemoAccount = {
  username: string;
  email: string;
  password: string;
  /** How long this account stays logged in. 30 days when not set. */
  sessionMs?: number;
};

/** Made-up accounts for trying the login. They exist only in the mock. */
export const demoAccounts: DemoAccount[] = [
  { username: 'customer', email: 'customer@demo.test', password: 'demo1234' },
  {
    // Logged out by itself after a minute, to show an expired session.
    username: 'expiring',
    email: 'expiring@demo.test',
    password: 'demo1234',
    sessionMs: 60 * 1000,
  },
];

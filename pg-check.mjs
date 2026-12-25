/**
 * Runs the account tests through the `pg` driver, the way the server talks to Azure:
 * `npm run test:pg`. The PostgreSQL server on the other end runs in memory.
 */
import { spawn } from 'node:child_process';

import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const port = 54329;
const server = new PGLiteSocketServer({
  db: await PGlite.create(),
  port,
  host: '127.0.0.1',
  maxConnections: 20,
});
await server.start();
const tests = spawn(process.execPath, ['--test', 'accounts.test.mjs'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    TEST_DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable`,
  },
});
tests.on('exit', async (code) => {
  await server.stop();
  process.exit(code ?? 1);
});

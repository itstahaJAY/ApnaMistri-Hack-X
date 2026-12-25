/**
 * Adds a person who can log in to the dashboard: `npm run create-admin`.
 * Stop the server first when it uses the local database: only one program can have it open.
 */
import { join } from 'node:path';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { fileURLToPath } from 'node:url';

import { createAccounts } from './accounts.mjs';
import { openDatabase } from './db.mjs';

let hidden = false;
const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) stdout.write(chunk, encoding);
    done();
  },
});
const lines = createInterface({ input: stdin, output, terminal: stdin.isTTY });
const ask = (question, secret = false) =>
  new Promise((resolve) => {
    lines.question(question, (answer) => {
      if (hidden) stdout.write('\n');
      hidden = false;
      resolve(answer);
    });
    hidden = secret;
  });

const email = await ask('Email: ');
const name = await ask('Name: ');
const password = await ask('Password (at least 8 characters, not shown): ', true);
lines.close();

const db = await openDatabase({
  url: process.env.DATABASE_URL,
  dataDir: join(process.env.DATA_DIR ?? fileURLToPath(new URL('./data', import.meta.url)), 'db'),
});
try {
  await createAccounts({ db, files: null }).createAdmin({ email, name, password });
  console.log('The admin can log in now.');
} catch (error) {
  console.error(error.code === '23505' ? 'This email already has an admin account.' : error.message);
  process.exitCode = 1;
} finally {
  await db.close();
}

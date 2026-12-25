import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

import { createLimit } from './limits.mjs';
import { startServer } from './server.mjs';

const JPG = Buffer.from('ffd8ffe000104a464946', 'hex');
const photo = (bytes = JPG) => new Blob([bytes], { type: 'image/jpeg' });
const customerForm = {
  fullName: 'Sana Javed',
  phone: '0301 7654321',
  address: 'House 12, Gulberg, Lahore',
  email: 'Sana@Example.test',
  password: 'correct horse',
};
const workerForm = {
  profilePhoto: photo(),
  fullName: 'Bilal Hussain',
  dob: '1990-02-28',
  phone: '+92 302 1112223',
  city: 'Lahore',
  address: 'Street 4, Johar Town',
  trade: 'Electrician',
  experience: '7',
  specialty: 'Wiring, ceiling fans, wiring ',
  serviceArea: 'Johar Town',
  tools: 'Tester, pliers',
  cnicNumber: '35202-1234567-1',
  cnicExpiry: '2033-05-01',
  cnicFront: photo(),
  cnicBack: photo(),
  email: 'bilal@example.test',
  username: 'Bilal.H',
  password: 'correct horse',
};

let server;
let base;
let dataDir;
before(async () => {
  dataDir = mkdtempSync(join(tmpdir(), 'apna-mistri-'));
  // With TEST_DATABASE_URL the same tests run against a PostgreSQL server that is still empty.
  const databaseUrl = process.env.TEST_DATABASE_URL;
  server = await startServer({ port: 0, dataDir, databaseUrl, demoAccounts: true });
  base = `http://127.0.0.1:${server.port}`;
});
after(async () => {
  await server.close();
  rmSync(dataDir, { recursive: true, force: true });
});

const call = async (path, { token, cookie, method, body, ...rest } = {}) => {
  const response = await fetch(base + path, {
    method: method ?? (body === undefined ? 'GET' : 'POST'),
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(cookie && { Cookie: cookie }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    ...rest,
  });
  const isJson = response.headers.get('content-type')?.includes('json');
  return { status: response.status, headers: response.headers, body: isJson && (await response.json()) };
};
const register = (role, fields) => {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return fetch(`${base}/register/${role}/`, { method: 'POST', body: form }).then(
    async (response) => ({ status: response.status, body: await response.json() }),
  );
};
const login = async (role, identifier, password = 'correct horse') =>
  (await call('/auth/login', { body: { role, identifier, password } })).body;
const renew = async (refreshToken) => (await call('/auth/renew', { body: { refreshToken } })).body;
const adminCookie = async () => {
  const { headers } = await call('/admin/api/login', {
    body: { email: 'admin@demo.test', password: 'demo1234' },
  });
  return headers.get('set-cookie').split(';')[0];
};
const findWorker = async (cookie, name) => {
  const { body } = await call('/admin/api/overview', { cookie });
  const { id } = body.workers.find((worker) => worker.name === name);
  return (await call(`/admin/api/workers/${id}`, { cookie })).body;
};
const decide = (cookie, { id, submittedAt }, status, reason) =>
  call(`/admin/api/workers/${id}/decision`, { cookie, body: { status, reason, submittedAt } });

test('a customer registers, logs in and changes the profile', async () => {
  assert.equal((await register('customer', customerForm)).status, 200);
  const { kind, session, profile } = await login('customer', ' SANA@example.test ');
  assert.equal(kind, 'signedIn');
  assert.deepEqual(profile, {
    name: 'Sana Javed',
    photo: null,
    phone: '+92 301 7654321',
    address: 'House 12, Gulberg, Lahore',
  });
  const token = session.accessToken;
  assert.equal((await call('/me', { token, body: { name: ' ', address: 'x' } })).status, 400);
  const saved = await call('/me', { token, body: { name: 'Sana J', address: 'DHA', phone: '1' } });
  assert.equal(saved.body.name, 'Sana J');
  assert.equal(saved.body.phone, '+92 301 7654321', 'only Admin can change the number');
  assert.deepEqual((await call('/me', { token })).body, saved.body);
});

test('a form is checked again on the server', async () => {
  const wrong = await register('customer', { ...customerForm, phone: '12', email: 'x', password: 'short' });
  assert.equal(wrong.status, 422);
  assert.deepEqual(Object.keys(wrong.body.problems).sort(), ['email', 'password', 'phone']);
  const again = await register('customer', { ...customerForm, email: 'other@example.test' });
  assert.deepEqual(again.body.problems, { phone: 'This is already registered' });

  const { cnicBack, ...noBack } = workerForm;
  const worker = await register('worker', { ...noBack, dob: '2015-01-01', trade: 'Hacker', cnicExpiry: '2020-01-01' });
  assert.deepEqual(Object.keys(worker.body.problems).sort(), ['cnicBack', 'cnicExpiry', 'dob', 'trade']);
  const fake = await register('worker', { ...workerForm, cnicFront: photo(Buffer.from('<html>')) });
  assert.deepEqual(Object.keys(fake.body.problems), ['cnicFront']);
  assert.ok(cnicBack);
  assert.equal(existsSync(join(dataDir, 'documents')), false);
  const photos = readdirSync(join(dataDir, 'profile-photos'));
  assert.equal(photos.length, 5, 'a refused form leaves no photos, only the demo workers have one');
});

test('a worker gets in only after an admin approved them', async () => {
  assert.equal((await register('worker', workerForm)).status, 200);
  assert.deepEqual(await login('worker', 'bilal.h'), {
    kind: 'restricted',
    restriction: { status: 'pending', reason: null },
  });
  assert.equal((await login('customer', 'bilal@example.test')).kind, 'invalidCredentials');

  const cookie = await adminCookie();
  const applied = await findWorker(cookie, 'Bilal Hussain');
  assert.equal(applied.cnicNumber, '3520212345671');
  assert.equal(applied.dateOfBirth, '1990-02-28');
  assert.equal((await call(applied.cnicFront)).status, 401, 'nobody else sees a CNIC');
  assert.equal((await call(applied.cnicFront, { cookie })).status, 200);

  assert.equal((await decide(cookie, applied, 'rejected')).status, 400, 'a reason is needed');
  await decide(cookie, applied, 'rejected', 'The CNIC photo is blurry');
  assert.deepEqual((await login('worker', 'bilal.h')).restriction, {
    status: 'rejected',
    reason: 'The CNIC photo is blurry',
  });

  const stranger = await register('worker', { ...workerForm, password: 'a wrong guess' });
  assert.equal(stranger.status, 422, 'only the worker can correct a rejected form');
  assert.equal((await register('worker', { ...workerForm, city: 'Kasur' })).status, 200);
  assert.equal(readdirSync(join(dataDir, 'documents')).length, 2, 'the old photos are gone');
  assert.equal((await decide(cookie, applied, 'approved')).status, 409, 'the form has changed');

  const corrected = await findWorker(cookie, 'Bilal Hussain');
  assert.equal(corrected.city, 'Kasur');
  assert.equal(corrected.status, 'pending');
  assert.equal((await decide(cookie, corrected, 'approved')).status, 200);
  const { session, profile } = await login('worker', 'bilal@example.test');
  assert.deepEqual(profile.skills, ['Wiring', 'ceiling fans', 'wiring']);
  assert.equal(profile.rating, null);
  assert.equal((await register('worker', workerForm)).status, 422, 'approved: no second form');

  const { status, body } = await call('/me', {
    token: session.accessToken,
    body: { ...profile, trade: 'Painter', about: 'Ten years', skills: ['Wiring'] },
  });
  assert.equal(status, 200);
  assert.deepEqual([body.trade, body.about, body.skills], ['Painter', 'Ten years', ['Wiring']]);
});

test('a suspended worker is out at once and learns why', async () => {
  const cookie = await adminCookie();
  const { session } = await login('worker', 'approved', 'demo1234');
  const token = session.accessToken;
  assert.equal((await call('/state', { token })).status, 200);
  const usman = await findWorker(cookie, 'Usman Ahmed');
  await decide(cookie, usman, 'suspended', 'Missed visits');
  assert.equal((await call('/state', { token })).status, 401);
  assert.deepEqual(await renew(session.refreshToken), {
    kind: 'restricted',
    restriction: { status: 'suspended', reason: 'Missed visits' },
  });
  assert.equal((await decide(cookie, usman, 'approved')).status, 200);
  assert.equal((await login('worker', 'approved', 'demo1234')).kind, 'signedIn');
  const { decisions } = await findWorker(cookie, 'Usman Ahmed');
  assert.deepEqual(decisions.map(({ status, admin }) => [status, admin]), [
    ['approved', 'Demo Admin'],
    ['suspended', 'Demo Admin'],
  ]);
});

test('a session is renewed, survives a lost answer, and ends', async () => {
  const { session } = await login('customer', 'customer', 'demo1234');
  const lost = await renew(session.refreshToken);
  assert.equal((await call('/me', { token: session.accessToken })).status, 401);
  assert.ok(lost.session.accessToken, 'this answer never reaches the phone');
  const second = await renew(session.refreshToken);
  assert.equal(second.kind, 'signedIn', 'so the phone may ask again with the old token');
  assert.equal((await call('/me', { token: second.session.accessToken })).status, 200);
  assert.equal((await renew(session.refreshToken)).kind, 'expired', 'the new one was used');

  await server.db.query(`update sessions set access_expires_at = now() - interval '1 second'`);
  assert.equal((await call('/me', { token: second.session.accessToken })).status, 401);
  const third = await renew(second.session.refreshToken);
  assert.equal(third.kind, 'signedIn');
  await call('/auth/logout', { body: { refreshToken: third.session.refreshToken } });
  assert.equal((await call('/me', { token: third.session.accessToken })).status, 401);
  assert.equal((await renew(third.session.refreshToken)).kind, 'expired');

  const { session: old } = await login('customer', 'customer', 'demo1234');
  await server.db.query(`update sessions set expires_at = now() - interval '1 second'`);
  assert.equal((await renew(old.refreshToken)).kind, 'expired');
});

test('everyone sees only their own bookings', async () => {
  const ali = (await login('customer', 'customer', 'demo1234')).session.accessToken;
  const sana = (await login('customer', 'sana@example.test')).session.accessToken;
  const bilal = (await login('worker', 'bilal.h')).session.accessToken;
  const slot = { day: 'Friday, Dec 25', from: '4:00 PM', to: '5:00 PM' };
  const { body: workers } = await call('/workers?category=Plumber', { token: ali });
  const body = {
    id: 'mine',
    type: 'scheduled',
    workerId: workers.find(({ name }) => name === 'Usman Ahmed').id,
    category: 'Plumber',
    location: 'DHA',
    description: 'Tap',
    slot,
  };
  assert.equal((await call('/bookings', { token: bilal, body })).status, 403);
  assert.equal((await call('/bookings', { body })).status, 401);
  assert.equal((await call('/bookings', { token: ali, body })).body.bookings.length, 1);
  for (const token of [sana, bilal]) {
    const { bookings, events } = (await call('/state', { token })).body;
    assert.deepEqual([bookings, events], [[], []]);
    const step = await call('/bookings/mine/steps', { token, body: { type: 'message', text: 'x' } });
    assert.equal(step.status, 404);
  }
  assert.equal((await call('/bookings', { token: sana, body })).status, 400);
});

test('the dashboard is closed to everyone but an admin', async () => {
  const { session } = await login('customer', 'customer', 'demo1234');
  assert.equal((await call('/admin/api/overview')).status, 401);
  const cookie = `admin=${session.accessToken}`;
  assert.equal((await call('/admin/api/overview', { cookie })).status, 403);
  const wrong = { email: 'admin@demo.test', password: 'nope nope' };
  assert.equal((await call('/admin/api/login', { body: wrong })).status, 401);
  const form = { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: '{}' };
  assert.equal((await fetch(`${base}/admin/api/login`, form)).status, 415);

  const admin = await adminCookie();
  assert.equal((await call('/me', { token: admin.split('=')[1] })).status, 403);
  await call('/admin/api/logout', { cookie: admin, body: {} });
  assert.equal((await call('/admin/api/overview', { cookie: admin })).status, 401);
});

test('the pages are served, and nothing next to them', async () => {
  for (const path of ['/', '/register/customer/', '/register/worker/script.js', '/admin/']) {
    assert.equal((await fetch(base + path)).status, 200, path);
  }
  for (const path of ['/register/worker/serve.mjs', '/register/worker/..%2Fpackage.json', '/admin/x.js']) {
    assert.equal((await fetch(base + path)).status, 404, path);
  }
  assert.ok((await fetch(`${base}/register/worker`)).url.endsWith('/register/worker/'));
});

test('guessing a password is stopped', async () => {
  const guesses = Array.from({ length: 12 }, () =>
    call('/auth/login', { body: { role: 'worker', identifier: 'pending', password: 'guess' } }),
  );
  const statuses = (await Promise.all(guesses)).map(({ status }) => status);
  assert.equal(statuses.filter((status) => status === 200).length, 10);
  assert.equal(statuses.filter((status) => status === 429).length, 2);

  const limit = createLimit({ max: 1, windowMs: 1000 });
  limit.count('a', 0);
  assert.equal(limit.isReached('a', 999), true);
  assert.equal(limit.isReached('a', 1001), false);
});

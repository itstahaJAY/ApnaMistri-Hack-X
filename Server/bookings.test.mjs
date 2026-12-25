import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';

import {
  ANSWER_LIMIT_MS,
  createBooking,
  emptyStore,
  endCountdowns,
  NEW_TIME_LIMIT_MS,
  takeStep,
} from './bookings.mjs';
import { startServer } from './server.mjs';

const slot = { day: 'Friday, Dec 25', from: '4:00 PM', to: '5:00 PM' };
const later = { day: 'Friday, Dec 25', from: '6:00 PM', to: '7:00 PM' };
let workers;
const usman = () => workers.find(({ name }) => name === 'Usman Ahmed');
const request = (id, type = 'scheduled') => ({
  id,
  type,
  workerId: usman().id,
  category: 'Plumber',
  location: 'DHA Phase 5, Lahore',
  description: 'Kitchen tap leaks',
  slot,
});

let server;
let base;
let dataDir;
const tokens = {};
before(async () => {
  dataDir = mkdtempSync(join(tmpdir(), 'apna-mistri-'));
  server = await startServer({ port: 0, dataDir });
  base = `http://127.0.0.1:${server.port}`;
  for (const [role, identifier] of [
    ['customer', 'customer'],
    ['worker', 'approved'],
  ]) {
    const response = await fetch(`${base}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ role, identifier, password: 'demo1234' }),
    });
    tokens[role] = (await response.json()).session.accessToken;
  }
  workers = await get('/workers?category=Plumber', 'customer');
});
after(async () => {
  await server.close();
  rmSync(dataDir, { recursive: true, force: true });
});

const get = async (path, role) =>
  (await fetch(base + path, { headers: { Authorization: `Bearer ${tokens[role]}` } })).json();
const post = async (path, role, body) => {
  const response = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${tokens[role]}` },
    body: JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
};
const state = async (role, query = '') =>
  (
    await fetch(`${base}/state?${query}`, {
      headers: { Authorization: `Bearer ${tokens[role]}` },
    })
  ).json();
const step = (id, role, type, extra = {}) =>
  post(`/bookings/${id}/steps`, role, { type, text: `${role} ${type}`, ...extra });
const find = (snapshot, id) => snapshot.bookings.find((item) => item.id === id);

test('a request becomes a finished, rated job over HTTP', async () => {
  assert.equal((await post('/bookings', 'customer', request('a'))).status, 200);
  await post('/bookings', 'customer', request('a'));
  assert.equal((await state('worker')).bookings.length, 1, 'the same request is saved once');

  const plan = [
    ['worker', 'interested'],
    ['worker', 'offer', { amountPkr: 3000 }],
    ['customer', 'offer', { amountPkr: 2600 }],
    ['worker', 'acceptOffer'],
    ['worker', 'proposeTime', { slot: later }],
    ['customer', 'refuseTime', { slot: later }],
    ['customer', 'proposeTime', { slot }],
    ['worker', 'acceptNewTime'],
    ['customer', 'message'],
    ['worker', 'depart', { note: 'Departed' }],
    ['worker', 'arrive'],
    ['worker', 'requestStart'],
    ['customer', 'refuseStart'],
    ['worker', 'requestStart'],
    ['customer', 'confirmStart'],
    ['worker', 'requestCompletion'],
    ['customer', 'confirmCompletion'],
    ['customer', 'rate', { rating: 5 }],
  ];
  for (const [role, type, extra] of plan) {
    const { status, body } = await step('a', role, type, extra);
    assert.equal(status, 200, `${role} ${type}: ${body.error}`);
  }
  const done = find(await state('customer'), 'a');
  const me = await fetch(`${base}/me`, { headers: { Authorization: `Bearer ${tokens.worker}` } });
  assert.equal((await me.json()).jobCount, 857, 'the 856 of the demo account and this one');
  assert.equal(done.customerName, 'Ali Khan', 'the name comes from the account');
  assert.equal(done.worker.name, 'Usman Ahmed');
  assert.equal(done.agreedPricePkr, 2600);
  assert.deepEqual(done.slot, slot);
  assert.equal(done.job.stage, 'completed');
  assert.equal(done.job.rating, 5);
  assert.equal((await step('a', 'customer', 'message')).status, 409, 'the chat is closed');
});

test('steps out of turn are refused and change nothing', async () => {
  await post('/bookings', 'customer', request('b'));
  const before = find(await state('worker'), 'b');
  assert.equal((await step('b', 'customer', 'offer', { amountPkr: 100 })).status, 409);
  assert.equal((await step('b', 'worker', 'depart')).status, 409);
  assert.equal((await step('b', 'customer', 'interested')).status, 400);
  assert.equal((await step('b', 'worker', 'constructor')).status, 400);
  assert.equal((await step('nope', 'worker', 'interested')).status, 404);
  await step('b', 'worker', 'interested');
  assert.equal((await step('b', 'worker', 'offer', { amountPkr: -5 })).status, 400);
  const late = await step('b', 'worker', 'interested');
  assert.equal(late.status, 409);
  assert.equal(find(late.body.state, 'b').status, 'negotiating', 'a refusal carries the real state');
  assert.equal(before.status, 'new');
});

test('the customer cannot accept a time that was just changed', async () => {
  await post('/bookings', 'customer', request('c'));
  await step('c', 'worker', 'interested');
  await step('c', 'worker', 'offer', { amountPkr: 2500 });
  await step('c', 'customer', 'acceptOffer');
  await step('c', 'worker', 'proposeTime', { slot });
  await step('c', 'worker', 'proposeTime', { slot: later });
  assert.equal((await step('c', 'customer', 'acceptTime', { slot })).status, 409);
  assert.equal((await step('c', 'customer', 'acceptTime', { slot: later })).status, 200);
});

test('nothing is sent again when nothing changed', async () => {
  const { epoch, version } = await state('worker');
  assert.deepEqual(await state('worker', `epoch=${epoch}&version=${version}`), {
    unchanged: true,
  });
});

test('a photo reaches the other side', async () => {
  const photo = Buffer.from('ffd8ffe000104a464946', 'hex');
  const image = { base64: photo.toString('base64'), width: 4, height: 3 };
  assert.equal((await step('c', 'worker', 'message', { text: '', image })).status, 200);
  const sent = find(await state('customer'), 'c').messages.at(-1).image;
  assert.deepEqual(Buffer.from(await (await fetch(base + sent.path)).arrayBuffer()), photo);
  assert.equal((await fetch(`${base}/photos/..%2Fbookings.json`)).status, 404);
  const page = { ...image, base64: Buffer.from('<script>').toString('base64') };
  assert.equal((await step('c', 'worker', 'message', { text: '', image: page })).status, 400);
});

test('three missed countdowns end the request', () => {
  const store = emptyStore();
  createBooking(store, request('d'), { id: 'customer', name: 'Ali Khan' }, usman());
  const take = (role, type, extra) => takeStep(store, 'd', role, { type, text: 'x', ...extra });
  take('worker', 'interested');
  take('worker', 'offer', { amountPkr: 2500 });
  take('customer', 'acceptOffer');
  for (const missed of [1, 2, 3]) {
    take('worker', 'proposeTime', { slot });
    take('customer', 'refuseTime', { slot });
    assert.equal(endCountdowns(store), false);
    assert.equal(endCountdowns(store, Date.now() + NEW_TIME_LIMIT_MS + 1), true);
    assert.equal(store.bookings[0].missedReplies, missed);
  }
  assert.equal(store.bookings[0].status, 'ended');
});

test('an urgent booking is confirmed with the price', async () => {
  await post('/bookings', 'customer', request('u', 'urgent'));
  await step('u', 'worker', 'interested');
  await step('u', 'worker', 'offer', { amountPkr: 3000 });
  const { body } = await step('u', 'customer', 'acceptOffer');
  assert.equal(find(body, 'u').status, 'confirmed');
  assert.equal((await step('u', 'worker', 'depart')).status, 200);
});

test('a request nobody answers ends', () => {
  const store = emptyStore();
  const ali = { id: 'customer', name: 'Ali Khan' };
  createBooking(store, request('e'), ali, usman());
  createBooking(store, request('f', 'urgent'), ali, usman());
  const status = (id) => store.bookings.find((booking) => booking.id === id).status;
  assert.equal(endCountdowns(store, Date.now() + ANSWER_LIMIT_MS.urgent + 1000), true);
  assert.deepEqual([status('e'), status('f')], ['new', 'ended']);
  endCountdowns(store, Date.now() + ANSWER_LIMIT_MS.scheduled + 1000);
  assert.equal(status('e'), 'ended');
});

test('customers find approved workers of a trade, and only those can be booked', async () => {
  assert.deepEqual(
    workers.map(({ name }) => name),
    ['Usman Ahmed', 'Bilal Hussain'],
    'not the pending, rejected and suspended ones',
  );
  assert.equal(workers[0].cnic, undefined);
  assert.deepEqual(workers[0].availability.Sunday.working, false);
  const nobody = { ...request('g'), workerId: '00000000-0000-0000-0000-000000000000' };
  assert.equal((await post('/bookings', 'customer', nobody)).status, 404);
  assert.equal((await post('/bookings', 'customer', { ...nobody, workerId: 'x' })).status, 404);
  assert.equal((await get('/workers', 'worker')).error, 'Not allowed');
});

test('a worker goes offline and changes the hours and the goal', async () => {
  const { availability } = await get('/me', 'worker');
  const changed = { ...availability, Friday: { working: false, from: '9:00 AM', to: '5:00 PM' } };
  await post('/me/settings', 'worker', { online: false, monthlyGoalPkr: 55000 });
  await post('/me/settings', 'worker', { availability: changed });
  const me = await get('/me', 'worker');
  assert.deepEqual([me.online, me.monthlyGoalPkr, me.availability], [false, 55000, changed]);
  const [found] = await get('/workers?category=Plumber', 'customer');
  assert.deepEqual([found.online, found.availability], [false, changed]);
  assert.equal((await post('/me/settings', 'worker', { monthlyGoalPkr: 0 })).status, 400);
  assert.equal((await post('/me/settings', 'worker', { availability: {} })).status, 400);
});

test('a support query is accepted and answered by an admin', async () => {
  const query = { id: 'q', category: 'Other', details: 'Help' };
  assert.equal((await post('/support', 'customer', query)).body.support.length, 1);
  const write = (text) => post('/support/q/messages', 'customer', { text });
  assert.equal((await write('Hello?')).status, 409, 'not accepted yet');
  assert.equal((await post('/support/q/messages', 'worker', { text: 'x' })).status, 404);

  const login = await fetch(`${base}/admin/api/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@demo.test', password: 'demo1234' }),
  });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const answer = (body, headers = { cookie }) =>
    fetch(`${base}/admin/api/support/q`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
    });
  assert.equal((await answer({ type: 'accept' }, {})).status, 401);
  assert.equal((await answer({ type: 'accept' })).status, 200);
  assert.equal((await write('It leaks')).status, 200);
  await answer({ type: 'reply', text: 'We call you' });
  const { support, events } = await state('customer');
  assert.deepEqual(
    support[0].messages.map(({ from, text }) => [from, text]),
    [['admin', ''], ['customer', 'It leaks'], ['admin', 'We call you']],
  );
  assert.equal(events.at(-1).type, 'supportMessage');
  assert.deepEqual((await state('worker')).support, []);
});

test('everything is still there after a restart', async () => {
  const before = await state('customer');
  await server.close();
  server = await startServer({ port: 0, dataDir });
  base = `http://127.0.0.1:${server.port}`;
  const after = await state('customer');
  assert.deepEqual({ ...after, now: 0 }, { ...before, now: 0 });
});

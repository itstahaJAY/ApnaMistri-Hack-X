/**
 * The backend of Apna Mistri. `node server.mjs` starts it on this computer, with nothing else to
 * install. With DATABASE_URL set it uses that PostgreSQL server instead of its own.
 *
 * For the apps. All but the first two groups need the access token of someone who is logged in:
 *   POST /auth/login, /auth/renew, /auth/logout
 *   GET  /photos/…                    photos from chats and profiles
 *   GET  /me, POST /me                the profile
 *   POST /me/settings                 a worker goes online, or changes the working hours or the goal
 *   GET  /workers?category=…          approved workers, for customers
 *   GET  /state?epoch=…&version=…     bookings and support queries, or { unchanged }
 *   POST /bookings                    a customer sends a request to a worker
 *   POST /bookings/:id/steps          one side takes a step, see bookings.mjs
 *   POST /support, /support/:id/messages   a question to Admin, and its chat
 *
 * For the browser:
 *   GET  /register/customer/, /register/worker/   the registration pages, which POST to the same address
 *   GET  /admin/                                  the dashboard. Its data is under /admin/api/
 */
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { networkInterfaces } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { ADMIN_SESSION_MS, createAccounts } from './accounts.mjs';
import { createBooking, emptyStore, endCountdowns, takeStep } from './bookings.mjs';
import { openDatabase } from './db.mjs';
import { addDemoAccounts } from './demo-accounts.mjs';
import { Refused } from './errors.mjs';
import { openFiles } from './files.mjs';
import { answerQuery, createQuery, queriesOf, writeToSupport } from './support.mjs';
import {
  readCookie,
  readFormData,
  readJson,
  sendImage,
  sendJson,
  sendPage,
} from './http.mjs';

/** A chat photo is sent as text inside JSON, which makes it a third larger. */
const MAX_STEP_BYTES = 12 * 1024 * 1024;
const ADMIN_COOKIE = 'admin';
const ID = '([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})';
const PAGES = {
  customer: new URL('../Customer/customer-app/registration-web/', import.meta.url),
  worker: new URL('../Worker/worker-app/registration-web/', import.meta.url),
  admin: new URL('./admin/', import.meta.url),
};

export async function startServer({
  port,
  dataDir,
  databaseUrl,
  fresh = false,
  demoAccounts = !databaseUrl,
  /** Behind a proxy the address of the sender is in a header, which anyone else could fake. */
  behindProxy = false,
  log = () => {},
}) {
  let handle = async () => {
    throw new Refused('The server is starting', 503);
  };
  const server = createServer((request, response) => {
    handle(request, response).catch((error) => {
      const known = error instanceof Refused;
      if (!known) console.error(error);
      if (response.headersSent) return response.end();
      const body = known ? { error: error.message, ...error.extra } : { error: 'Server error' };
      sendJson(response, known ? error.status : 500, body);
    });
  });
  // The port comes first: when this fails, the server already runs, and two programs must never
  // have the local database open at the same time.
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '0.0.0.0', resolve);
  });

  let store = emptyStore();
  const file = join(dataDir, 'bookings.json');
  if (fresh) {
    rmSync(file, { force: true });
    rmSync(join(dataDir, 'photos'), { recursive: true, force: true });
  }
  mkdirSync(dataDir, { recursive: true });

  const db = await openDatabase({ url: databaseUrl, dataDir: join(dataDir, 'db') });
  const files = openFiles(dataDir);
  const accounts = createAccounts({
    db,
    files,
    workOf: (id) => {
      const mine = store.bookings.filter(
        ({ workerId, status }) => workerId === id && status === 'confirmed',
      );
      const ratings = mine.map(({ job }) => job.rating).filter((rating) => rating !== null);
      const isDone = ({ job }) => job.stage === 'completed';
      return {
        jobs: mine.filter(isDone).length,
        stars: ratings.reduce((sum, rating) => sum + rating, 0),
        rated: ratings.length,
        /** The times that are taken. */
        busy: mine
          .filter((booking) => booking.type === 'scheduled' && !isDone(booking))
          .map(({ slot }) => slot),
      };
    },
  });
  if (demoAccounts && (await addDemoAccounts({ db, files, accounts }))) {
    log('Added demo accounts, see demo-accounts.mjs');
  }

  /* ---------- bookings ---------- */

  if (fresh) await db.query(`delete from app_state where name = 'work'`);
  const [saved] = await db.query(`select data from app_state where name = 'work'`);
  if (saved) store = { ...store, ...JSON.parse(saved.data) };
  else if (existsSync(file)) store = { ...store, ...(await readFirstBookings()) };

  /** The first version kept the bookings in a file, and knew one worker by a made-up ID. */
  async function readFirstBookings() {
    const old = JSON.parse(readFileSync(file, 'utf8'));
    const [usman] = await db.query(`select id from accounts where username = 'approved'`);
    for (const booking of old.bookings) {
      booking.type ??= 'scheduled';
      if (booking.workerId === 'usman-ahmed' && usman) booking.workerId = usman.id;
    }
    // From before there were accounts, so nobody could open them.
    old.bookings = old.bookings.filter(({ customerId }) => customerId);
    return old;
  }

  let saving = Promise.resolve();
  /** One after the other, so an older state never replaces a newer one. */
  const save = () => {
    const work = saving.then(() =>
      db.query(
        `insert into app_state (name, data) values ('work', $1)
         on conflict (name) do update set data = excluded.data, saved_at = now()`,
        [JSON.stringify(store)],
      ),
    );
    saving = work.catch(() => {});
    return work;
  };

  const isMine = (account, booking) =>
    account.role === 'customer'
      ? booking.customerId === account.id && !booking.removedByCustomer
      : booking.workerId === account.id;

  const snapshot = async (account) => {
    const mine = store.bookings.filter((booking) => isMine(account, booking));
    const support = queriesOf(store, account);
    const ids = new Set([...mine, ...support].map(({ id }) => id));
    const now = {
      epoch: store.epoch,
      version: store.version,
      now: Date.now(),
      bookings: mine.map((booking) => ({ ...booking })),
      support: support.map((query) => ({ ...query })),
      events: store.events.filter(({ bookingId }) => ids.has(bookingId)),
    };
    if (mine.length === 0) return now;
    // Each side also gets the name and photo of the other.
    if (account.role === 'customer') {
      const workers = await accounts.findWorkers({
        ids: [...new Set(mine.map(({ workerId }) => workerId))],
      });
      const byId = new Map(workers.map((worker) => [worker.id, worker]));
      for (const booking of now.bookings) booking.worker = byId.get(booking.workerId);
    } else {
      const photos = await accounts.customerPhotos([
        ...new Set(mine.map(({ customerId }) => customerId)),
      ]);
      for (const booking of now.bookings) booking.customerPhoto = photos.get(booking.customerId);
    }
    return now;
  };

  async function savePhoto(image) {
    const { base64, width, height } = image;
    if (typeof base64 !== 'string' || !(width > 0) || !(height > 0)) {
      throw new Refused('Invalid photo', 400);
    }
    const name = await files.save('chat', Buffer.from(base64, 'base64'));
    return { path: `/photos/${name}`, width, height };
  }

  async function step({ account, request, params: [id] }) {
    const input = await readJson(request, MAX_STEP_BYTES);
    const booking = store.bookings.find((item) => item.id === decodeURIComponent(id));
    if (!booking || !isMine(account, booking)) throw new Refused('Booking not found', 404);
    if (input?.image) input.image = await savePhoto(input.image);
    try {
      takeStep(store, booking.id, account.role, input);
    } catch (error) {
      // The app was behind: tell it how things are now.
      if (error instanceof Refused && error.status === 409) {
        error.extra = { state: await snapshot(account) };
      }
      throw error;
    }
    await save();
    log(`${booking.jobNumber}  ${account.role}  ${input.type}`);
    return snapshot(account);
  }

  async function book({ account, request }) {
    const input = await readJson(request);
    const isId = new RegExp(`^${ID}$`).test(input?.workerId);
    const [worker] = isId ? await accounts.findWorkers({ ids: [input.workerId] }) : [];
    const open = await accounts.findWorkers({ trade: worker?.trade });
    if (!worker || !open.some(({ id }) => id === worker.id)) {
      throw new Refused('This worker is not available', 404);
    }
    const booking = createBooking(store, input, account, worker);
    await save();
    log(`${booking.jobNumber}  customer  requested ${worker.name} (${booking.type})`);
    return snapshot(account);
  }

  async function writeMessage({ account, request, params: [id] }) {
    const input = await readJson(request, MAX_STEP_BYTES);
    if (input?.image) input.image = await savePhoto(input.image);
    writeToSupport(store, decodeURIComponent(id), input, account);
    await save();
    return snapshot(account);
  }

  /* ---------- routes ---------- */

  const BOTH = ['customer', 'worker'];
  const PHOTO_CACHE = 'public, max-age=86400';
  /** The answer of a route is sent as JSON, unless the route already sent something itself. */
  const routes = [
    ['POST', '/auth/login', async ({ request, address }) =>
      accounts.login(await readJson(request), address)],
    ['POST', '/auth/renew', async ({ request }) =>
      accounts.renew((await readJson(request))?.refreshToken)],
    ['POST', '/auth/logout', async ({ request }) => {
      await accounts.logout((await readJson(request))?.refreshToken);
      return {};
    }],
    ['GET', '/photos/profile/([^/]+)', async ({ response, params: [name] }) =>
      sendImage(response, await files.read('profile', name), PHOTO_CACHE)],
    ['GET', '/photos/([^/]+)', async ({ response, params: [name] }) =>
      sendImage(response, await files.read('chat', name), PHOTO_CACHE)],

    ['GET', '/me', ({ account }) => accounts.profileOf(account), BOTH],
    ['POST', '/me', async ({ account, request }) =>
      accounts.saveProfile(account, await readJson(request)), BOTH],
    ['POST', '/me/settings', async ({ account, request }) =>
      accounts.saveSettings(account, await readJson(request)), ['worker']],
    ['GET', '/workers', ({ query }) =>
      accounts.findWorkers({ trade: query.get('category') }), ['customer']],
    ['GET', '/state', ({ account, query }) =>
      query.get('epoch') === store.epoch && Number(query.get('version')) === store.version
        ? { unchanged: true }
        : snapshot(account), BOTH],
    ['POST', '/bookings', book, ['customer']],
    ['POST', '/support', async ({ account, request }) => {
      const query = createQuery(store, await readJson(request), account);
      await save();
      log(`${query.referenceId}  ${account.role}  asked for support`);
      return snapshot(account);
    }, BOTH],
    ['POST', '/support/([^/]+)/messages', writeMessage, BOTH],
    ['POST', '/bookings/([^/]+)/steps', step, BOTH],

    ['POST', '/register/(customer|worker)/', async ({ request, address, params: [role] }) => {
      await accounts.register(role, await readFormData(request), address);
      log(`New ${role} registered`);
      return {};
    }],
    ['GET', '/register/(customer|worker)/(.*)', ({ response, params: [role, path] }) =>
      sendPage(response, PAGES[role], path)],

    ['POST', '/admin/api/login', async ({ request, response, address, isSecure }) => {
      const token = await accounts.loginAdmin(await readJson(request), address);
      if (!token) throw new Refused('Wrong email or password', 401);
      const cookie = `${ADMIN_COOKIE}=${token}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=${ADMIN_SESSION_MS / 1000}`;
      sendJson(response, 200, {}, { 'Set-Cookie': isSecure ? `${cookie}; Secure` : cookie });
    }],
    ['POST', '/admin/api/logout', async ({ request, response }) => {
      await accounts.logout(readCookie(request, ADMIN_COOKIE));
      const cookie = `${ADMIN_COOKIE}=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0`;
      sendJson(response, 200, {}, { 'Set-Cookie': cookie });
    }],
    ['GET', '/admin/api/overview', async ({ account }) => ({
      admin: account.name,
      workers: await accounts.listWorkers(),
      customers: await accounts.listCustomers(),
      bookings: store.bookings.map((booking) => ({
        id: booking.id,
        type: booking.type,
        jobNumber: booking.jobNumber,
        customer: booking.customerName,
        category: booking.category,
        description: booking.description,
        location: booking.location,
        status: booking.status === 'confirmed' ? booking.job.stage : booking.status,
        pricePkr: booking.agreedPricePkr,
        slot: booking.slot,
      })),
      support: store.support,
    }), ['admin']],
    ['POST', '/admin/api/support/([^/]+)', async ({ request, params: [id] }) => {
      const query = answerQuery(store, decodeURIComponent(id), await readJson(request));
      await save();
      return query;
    }, ['admin']],
    ['GET', `/admin/api/workers/${ID}`, ({ params: [id] }) => accounts.getWorker(id), ['admin']],
    ['POST', `/admin/api/workers/${ID}/decision`, async ({ account, request, params: [id] }) => {
      const worker = await accounts.decide(account, id, await readJson(request));
      log(`${worker.name} is now ${worker.status}`);
      return worker;
    }, ['admin']],
    ['GET', '/admin/api/documents/([^/]+)', async ({ response, params: [name] }) =>
      sendImage(response, await files.read('document', name), 'private, no-store'), ['admin']],
    ['GET', '/admin/(.*)', ({ response, params: [path] }) =>
      sendPage(response, PAGES.admin, path)],

    ['GET', '/', ({ response }) => {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Apna Mistri server</title><h1>Apna Mistri server is running</h1>
<p><a href="/register/customer/">Register as a customer</a></p>
<p><a href="/register/worker/">Register as a worker</a></p><p><a href="/admin/">Admin</a></p></html>`,
      );
    }],
  ].map(([method, path, handler, roles]) => ({
    method,
    path: new RegExp(`^${path}$`),
    handler,
    roles,
  }));

  handle = async (request, response) => {
    const { pathname, searchParams } = new URL(request.url, 'http://server');
    if (/^\/(admin|register\/(customer|worker))$/.test(pathname)) {
      return response.writeHead(301, { Location: `${pathname}/` }).end();
    }
    if (endCountdowns(store)) await save();
    const route = routes.find(({ method, path }) => method === request.method && path.test(pathname));
    if (!route) throw new Refused('Not found', 404);

    const forwarded = behindProxy ? request.headers['x-forwarded-for']?.split(',').at(-1) : null;
    const isAdmin = pathname.startsWith('/admin/');
    // A form on another website can send a request with the cookie, but never as JSON.
    if (isAdmin && request.method === 'POST') {
      const isJson = request.headers['content-type']?.startsWith('application/json');
      if (!isJson) throw new Refused('Send JSON', 415);
    }
    const token = isAdmin
      ? readCookie(request, ADMIN_COOKIE)
      : /^Bearer (.+)$/.exec(request.headers.authorization ?? '')?.[1];
    const answer = await route.handler({
      request,
      response,
      query: searchParams,
      params: route.path.exec(pathname).slice(1),
      address: forwarded?.trim() || request.socket.remoteAddress,
      isSecure: behindProxy && request.headers['x-forwarded-proto'] === 'https',
      account: route.roles ? await accounts.authenticate(token, route.roles) : null,
    });
    if (!response.headersSent) sendJson(response, 200, answer);
  };

  return {
    port: server.address().port,
    db,
    async close() {
      server.close();
      server.closeAllConnections();
      await saving;
      await db.close();
    },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT) || 4000;
  try {
    const server = await startServer({
      port,
      dataDir: process.env.DATA_DIR ?? fileURLToPath(new URL('./data', import.meta.url)),
      databaseUrl: process.env.DATABASE_URL,
      behindProxy: process.env.BEHIND_PROXY === '1',
      fresh: process.argv.includes('--fresh'),
      log: (line) => console.log(`${new Date().toLocaleTimeString()}  ${line}`),
    });
    for (const signal of ['SIGINT', 'SIGTERM']) {
      process.once(signal, () => server.close().finally(() => process.exit(0)));
    }
  } catch (error) {
    console.error(
      error.code === 'EADDRINUSE'
        ? `Port ${port} is in use. Is the server already running in another terminal?`
        : error,
    );
    process.exit(1);
  }
  const addresses = Object.values(networkInterfaces())
    .flat()
    .filter(({ family, internal }) => family === 'IPv4' && !internal);
  console.log('Apna Mistri server is running. Open one of these in the browser of each phone:');
  for (const { address } of addresses) console.log(`  http://${address}:${port}`);
  console.log(`The admin dashboard: http://localhost:${port}/admin/`);
}

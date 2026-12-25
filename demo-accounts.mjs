/**
 * Made-up accounts, to try every login on this computer. They are added only to the local
 * database, never to the one in DATABASE_URL.
 */
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

import { hashPassword } from './passwords.mjs';

const PASSWORD = 'demo1234';
const CUSTOMER_PHOTOS = new URL('../Customer/customer-app/assets/customer/', import.meta.url);

const CUSTOMER = { email: 'customer@demo.test', username: 'customer', name: 'Ali Khan' };
const ADMIN = { email: 'admin@demo.test', name: 'Demo Admin' };
const PLUMBING = ['Leak Repair', 'Tap & Pipe Fix', 'Drainage', 'Water Pumps', 'Bathroom Fittings'];
const ELECTRICAL = ['Wiring', 'Fans & Lights', 'Switches', 'UPS & Inverters'];
const CARPENTRY = ['Doors', 'Cabinets', 'Furniture Repair', 'Wood Polish'];
/** `photo` is a picture of the sample workers in the Customer app. */
const WORKERS = [
  {
    username: 'approved',
    name: 'Usman Ahmed',
    photo: 'usman-ahmed.png',
    trade: 'Plumber',
    skills: PLUMBING,
    years: 8,
    rating: 4.9,
    jobs: 856,
  },
  { username: 'pending', name: 'Kashif Mehmood', status: 'pending' },
  {
    username: 'rejected',
    name: 'Naveed Iqbal',
    status: 'rejected',
    reason: 'CNIC front photo was blurry. Please upload a clear photo.',
  },
  {
    username: 'suspended',
    name: 'Salman Raza',
    status: 'suspended',
    reason: 'Two customers reported missed visits.',
  },
  {
    username: 'demo-tariq',
    name: 'Tariq Mahmood',
    photo: 'tariq-mahmood.png',
    trade: 'Electrician',
    skills: ELECTRICAL,
    area: 'Bahria Town, Lahore',
    years: 6,
    rating: 4.8,
    jobs: 418,
  },
  {
    username: 'demo-bilal',
    name: 'Bilal Hussain',
    photo: 'bilal-hussain.png',
    trade: 'Plumber',
    skills: PLUMBING,
    area: 'Johar Town, Lahore',
    rating: 4.7,
    jobs: 198,
  },
  {
    username: 'demo-rashid',
    name: 'Rashid Ali',
    photo: 'rashid-ali.png',
    trade: 'AC Technician',
    skills: ['AC Service', 'Gas Refill', 'Installation'],
    area: 'Model Town, Lahore',
    years: 4,
    rating: 4.7,
    jobs: 158,
  },
  {
    username: 'demo-asif',
    name: 'Asif Khan',
    photo: 'asif-khan.png',
    trade: 'Carpenter',
    skills: CARPENTRY,
    years: 4,
    rating: 4.6,
    jobs: 142,
  },
];

/** True when something was added. A demo worker that is missing is added later too. */
export async function addDemoAccounts({ db, files, accounts }) {
  const known = new Set(
    (await db.query('select role, username, email from accounts')).map(
      ({ role, username, email }) => `${role} ${username ?? email}`,
    ),
  );
  const missing = WORKERS.map((worker, index) => ({ ...worker, index })).filter(
    ({ username }) => !known.has(`worker ${username}`),
  );
  // An earlier database of real people, without the demo customer, stays as it is.
  if (known.size > 0 && !known.has('customer customer')) return false;
  if (missing.length === 0) return false;
  if (known.size === 0) await accounts.createAdmin({ ...ADMIN, password: PASSWORD });

  const passwordHash = await hashPassword(PASSWORD);
  const add = (tx, id, role, { name, email, username, phone, photo = null }) =>
    tx.query(
      `insert into accounts
         (id, role, full_name, email, username, phone, password_hash, profile_photo)
       values ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [id, role, name, email, username, phone, passwordHash, photo],
    );
  for (const worker of missing) {
    const file = worker.photo && new URL(worker.photo, CUSTOMER_PHOTOS);
    worker.photo = file && existsSync(file) ? await files.save('profile', readFileSync(file)) : null;
  }
  await db.transaction(async (tx) => {
    if (known.size === 0) {
      const id = randomUUID();
      await add(tx, id, 'customer', { ...CUSTOMER, phone: '+923001234567' });
      await tx.query('insert into customers (account_id, address) values ($1, $2)', [
        id,
        'DHA Phase 5, Lahore',
      ]);
    }
    for (const worker of missing) {
      const id = randomUUID();
      const skills = worker.skills ?? PLUMBING;
      await add(tx, id, 'worker', {
        ...worker,
        email: `${worker.username}@demo.test`,
        phone: `+92300000000${worker.index}`,
      });
      await tx.query(
        `insert into workers (account_id, status, status_reason, date_of_birth, city, address,
                trade, years_experience, specialty, service_area, tools, cnic_number, cnic_expiry,
                skills, rating, job_count)
         values ($1, $2, $3, '1995-04-12', 'Lahore', 'DHA Phase 5, Lahore', $4, $5, $6, $7,
                'Own tools', $8, '2032-01-01', $9, $10, $11)`,
        [
          id,
          worker.status ?? 'approved',
          worker.reason ?? null,
          worker.trade ?? 'Plumber',
          worker.years ?? 5,
          skills.join(', '),
          worker.area ?? 'DHA Phase 5, Lahore',
          `000000000000${worker.index}`,
          skills,
          worker.rating ?? null,
          worker.jobs ?? 0,
        ],
      );
    }
  });
  return true;
}

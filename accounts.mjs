/**
 * Accounts of customers, workers and admins: registration, login and sessions, the profile, and the
 * decisions of an admin about a worker.
 */
import { createHash, randomBytes, randomUUID } from 'node:crypto';

import { Refused } from './errors.mjs';
import { createLimit } from './limits.mjs';
import { hashPassword, verifyPassword } from './passwords.mjs';
import { startingPrice } from './prices.mjs';
import { MAX_SKILLS, readForm, refuseForm, TRADES } from './registration.mjs';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
/** The apps renew their session a minute before the access token ends. */
export const ACCESS_MS = 15 * MINUTE;
export const SESSION_MS = 30 * DAY;
/** An admin logs in again every day. */
export const ADMIN_SESSION_MS = 12 * 60 * MINUTE;

const hash = (token) => createHash('sha256').update(token).digest('hex');
const newToken = () => randomBytes(32).toString('base64url');

/** What Admin can do with a worker, by the status they have now. */
const DECISIONS = {
  pending: ['approved', 'rejected'],
  approved: ['suspended'],
  suspended: ['approved'],
  // A mistake can be corrected. Otherwise the worker sends the form again.
  rejected: ['approved'],
};

const TAKEN = 'This is already registered';
/** The unique constraints in the database, and the field of the form each one is about. */
const UNIQUE = {
  accounts_email_key: 'email',
  accounts_username_key: 'username',
  accounts_phone_key: 'phone',
  workers_cnic_key: 'cnicNumber',
};

const showPhone = (phone) => phone?.replace(/^\+92(\d{3})(\d{7})$/, '+92 $1 $2') ?? null;
const photoPath = (name) => (name ? `/photos/profile/${name}` : null);

/** "Pipe repair, tap fitting" -> the first skills on the profile. The worker can change them. */
const skillsFrom = (specialty) =>
  [...new Set(specialty.split(/[,;\n]/).map((skill) => skill.trim().slice(0, 30)))]
    .filter(Boolean)
    .slice(0, MAX_SKILLS);

const line = (value, name, max) => {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!clean || clean.length > max) throw new Refused(`${name} is missing or too long`, 400);
  return clean;
};

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DEFAULT_HOURS = Object.fromEntries(
  WEEKDAYS.map((day) => [day, { working: day !== 'Sunday', from: '9:00 AM', to: '7:00 PM' }]),
);

/** The rating of the jobs before this server, and the ones customers gave since. */
function ratingOf({ rating, job_count: jobs }, { stars, rated }) {
  const before = rating === null ? 0 : jobs;
  const all = before + rated;
  return all === 0 ? rating : Math.round(((rating * before + stars) / all) * 10) / 10;
}

/** `workOf` tells what a worker did in the bookings: finished jobs, and the stars they got. */
export function createAccounts({
  db,
  files,
  workOf = () => ({ jobs: 0, stars: 0, rated: 0, busy: [] }),
}) {
  /** Wrong passwords for one account, and from one network (a whole office can share one address). */
  const wrongForAccount = createLimit({ max: 10, windowMs: 15 * MINUTE });
  const wrongFromAddress = createLimit({ max: 60, windowMs: 15 * MINUTE });
  const registrations = createLimit({ max: 30, windowMs: 60 * MINUTE });

  async function checkPassword(key, address, password, passwordHash) {
    if (wrongForAccount.isReached(key) || wrongFromAddress.isReached(address)) {
      throw new Refused('Too many attempts', 429);
    }
    // Counted before the check, so many guesses at the same moment do not slip through.
    wrongForAccount.count(key);
    const right = await verifyPassword(password, passwordHash);
    if (right) wrongForAccount.clear(key);
    else wrongFromAddress.count(address);
    return right;
  }

  /* ---------- profile ---------- */

  async function profileOf({ id, role }) {
    const [row] = await db.query(
      `select a.username, a.full_name, a.phone, a.profile_photo, c.address, w.trade, w.skills, w.about,
              w.years_experience, w.service_area, w.rating::float8 as rating, w.job_count, w.status,
              w.online, w.working_hours, w.monthly_goal
         from accounts a
         left join customers c on c.account_id = a.id
         left join workers w on w.account_id = a.id
        where a.id = $1`,
      [id],
    );
    const shared = { name: row.full_name, photo: photoPath(row.profile_photo) };
    const work = workOf(id);
    return role === 'customer'
      ? { ...shared, phone: showPhone(row.phone), address: row.address }
      : {
          ...shared,
          trade: row.trade,
          verified: row.status === 'approved',
          rating: ratingOf(row, work),
          jobCount: row.job_count + work.jobs,
          skills: row.skills,
          yearsExperience: row.years_experience,
          serviceArea: row.service_area,
          about: row.about,
          online: row.online,
          availability: row.working_hours ?? DEFAULT_HOURS,
          monthlyGoalPkr: row.monthly_goal,
        };
  }

  /** What a worker switches in the app: online, the working hours and the goal of the month. */
  async function saveSettings(account, { online, availability, monthlyGoalPkr } = {}) {
    if (online !== undefined && typeof online !== 'boolean') throw new Refused('Invalid', 400);
    if (
      monthlyGoalPkr !== undefined &&
      !(Number.isInteger(monthlyGoalPkr) && monthlyGoalPkr > 0 && monthlyGoalPkr < 10_000_000)
    ) {
      throw new Refused('Invalid goal', 400);
    }
    const time = (value) => {
      if (!/^\d{1,2}:\d{2} [AP]M$/.test(value)) throw new Refused('Invalid hours', 400);
      return value;
    };
    const hours =
      availability &&
      Object.fromEntries(
        WEEKDAYS.map((day) => {
          const { working, from, to } = availability[day] ?? {};
          return [day, { working: working === true, from: time(from), to: time(to) }];
        }),
      );
    await db.query(
      `update workers
          set online = coalesce($2, online), monthly_goal = coalesce($3, monthly_goal),
              working_hours = coalesce($4::jsonb, working_hours)
        where account_id = $1`,
      [account.id, online ?? null, monthlyGoalPkr ?? null, hours ? JSON.stringify(hours) : null],
    );
    return profileOf(account);
  }

  /* ---------- what one side sees of the other ---------- */

  /** Workers as customers see them: of one trade, the ones in `ids`, or all who are approved. */
  async function findWorkers({ trade = null, ids = null }) {
    const rows = await db.query(
      `select a.id, a.full_name, a.profile_photo, w.trade, w.service_area, w.years_experience,
              w.about, w.skills, w.rating::float8 as rating, w.job_count, w.online, w.working_hours
         from accounts a join workers w on w.account_id = a.id
        where case when $2::uuid[] is null
                   then w.status = 'approved' and ($1::text is null or w.trade = $1)
                   else a.id = any($2::uuid[]) end`,
      [trade, ids],
    );
    return rows
      .map((row) => {
        const work = workOf(row.id);
        return {
          id: row.id,
          name: row.full_name,
          photo: photoPath(row.profile_photo),
          trade: row.trade,
          area: row.service_area,
          about: row.about,
          skills: row.skills,
          rating: ratingOf(row, work),
          jobs: row.job_count + work.jobs,
          yearsExperience: row.years_experience,
          offerPkr: startingPrice(row.trade, row.years_experience),
          online: row.online,
          availability: row.working_hours ?? DEFAULT_HOURS,
          busy: work.busy,
        };
      })
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.jobs - a.jobs);
  }

  /** The photos of customers, by account. */
  async function customerPhotos(ids) {
    const rows = await db.query(
      'select id, profile_photo from accounts where id = any($1::uuid[])',
      [ids],
    );
    return new Map(rows.map(({ id, profile_photo: photo }) => [id, photoPath(photo)]));
  }

  /** Changes what a person may change. The phone number and the photo are not among it. */
  async function saveProfile(account, input) {
    const name = line(input?.name, 'Name', 80);
    if (account.role === 'customer') {
      const address = line(input.address, 'Address', 200);
      await db.transaction(async (tx) => {
        await tx.query('update accounts set full_name = $2 where id = $1', [account.id, name]);
        await tx.query('update customers set address = $2 where account_id = $1', [
          account.id,
          address,
        ]);
      });
      return profileOf(account);
    }
    const { trade, skills, yearsExperience, about } = input;
    const serviceArea = line(input.serviceArea, 'Service area', 100);
    if (!TRADES.includes(trade)) throw new Refused('Unknown trade', 400);
    if (!Number.isInteger(yearsExperience) || yearsExperience < 0 || yearsExperience > 60) {
      throw new Refused('Invalid experience', 400);
    }
    if (!Array.isArray(skills) || skills.length > MAX_SKILLS) {
      throw new Refused('Too many skills', 400);
    }
    const cleanSkills = [...new Set(skills.map((skill) => line(skill, 'Skill', 30)))];
    if (typeof about !== 'string' || about.length > 300) throw new Refused('Invalid text', 400);
    await db.transaction(async (tx) => {
      await tx.query('update accounts set full_name = $2 where id = $1', [account.id, name]);
      await tx.query(
        `update workers set trade = $2, skills = $3, years_experience = $4, service_area = $5,
                about = $6
          where account_id = $1`,
        [account.id, trade, cleanSkills, yearsExperience, serviceArea, about.trim()],
      );
    });
    return profileOf(account);
  }

  /* ---------- sessions ---------- */

  const newTokens = () => ({ accessToken: newToken(), refreshToken: newToken() });
  const from = (now, ms) => new Date(now + ms);

  /** What the app keeps. The phone counts the time itself, because its clock can be off. */
  const signedIn = async (account, tokens) => ({
    kind: 'signedIn',
    session: { ...tokens, expiresInMs: ACCESS_MS },
    profile: await profileOf(account),
  });

  async function openSession(accountId, accessMs, sessionMs) {
    const tokens = newTokens();
    const now = Date.now();
    await db.query('delete from sessions where expires_at < now()');
    await db.query(
      `insert into sessions (id, account_id, access_hash, access_expires_at, refresh_hash, expires_at)
       values ($1, $2, $3, $4, $5, $6)`,
      [
        randomUUID(),
        accountId,
        hash(tokens.accessToken),
        from(now, accessMs),
        hash(tokens.refreshToken),
        from(now, sessionMs),
      ],
    );
    return tokens;
  }

  const restrictionOf = ({ role, status, status_reason: reason }) =>
    role === 'worker' && status !== 'approved'
      ? { kind: 'restricted', restriction: { status, reason } }
      : null;

  async function login(input, address) {
    const { role } = input ?? {};
    if (role !== 'customer' && role !== 'worker') throw new Refused('Unknown role', 400);
    if (typeof input.identifier !== 'string' || typeof input.password !== 'string') {
      throw new Refused('Email and password are needed', 400);
    }
    const name = input.identifier.trim().toLowerCase().slice(0, 120);
    const [account] = await db.query(
      `select a.id, a.role, a.password_hash, w.status, w.status_reason
         from accounts a left join workers w on w.account_id = a.id
        where a.role = $1 and (a.email = $2 or a.username = $2)`,
      [role, name],
    );
    const password = input.password.slice(0, 200);
    // One count per account, whether its email or its username was typed.
    const key = account?.id ?? `${role}:${name}`;
    const right = await checkPassword(key, address, password, account?.password_hash);
    if (!right) return { kind: 'invalidCredentials' };
    const restricted = restrictionOf(account);
    if (restricted) return restricted;
    const tokens = await openSession(account.id, ACCESS_MS, SESSION_MS);
    return signedIn(account, tokens);
  }

  async function renew(refreshToken) {
    if (typeof refreshToken !== 'string') throw new Refused('No token', 400);
    const given = hash(refreshToken);
    const [session] = await db.query(
      `select s.id as session_id, a.id, a.role, w.status, w.status_reason
         from sessions s
         join accounts a on a.id = s.account_id
         left join workers w on w.account_id = a.id
        where (s.refresh_hash = $1 or s.previous_refresh_hash = $1) and s.expires_at > now()
          and a.role <> 'admin'`,
      [given],
    );
    if (!session) return { kind: 'expired' };
    const restricted = restrictionOf(session);
    if (restricted) {
      await db.query('delete from sessions where id = $1', [session.session_id]);
      return restricted;
    }
    const tokens = newTokens();
    const now = Date.now();
    await db.query(
      `update sessions
          set access_hash = $2, access_expires_at = $3, refresh_hash = $4,
              previous_refresh_hash = $5, expires_at = $6
        where id = $1`,
      [
        session.session_id,
        hash(tokens.accessToken),
        from(now, ACCESS_MS),
        hash(tokens.refreshToken),
        given,
        from(now, SESSION_MS),
      ],
    );
    return signedIn(session, tokens);
  }

  async function logout(token) {
    if (typeof token !== 'string') return;
    await db.query(
      `delete from sessions
        where refresh_hash = $1 or previous_refresh_hash = $1 or access_hash = $1`,
      [hash(token)],
    );
  }

  /** Who sent a request, or a refusal. A suspended worker is refused at once. */
  async function authenticate(accessToken, roles) {
    const refuse = () => new Refused('Please log in', 401);
    if (!accessToken) throw refuse();
    const [account] = await db.query(
      `select s.id as session_id, s.previous_refresh_hash, a.id, a.role, a.full_name, a.email,
              a.username, w.status
         from sessions s
         join accounts a on a.id = s.account_id
         left join workers w on w.account_id = a.id
        where s.access_hash = $1 and s.access_expires_at > now()`,
      [hash(accessToken)],
    );
    if (!account || restrictionOf(account)) throw refuse();
    if (!roles.includes(account.role)) throw new Refused('Not allowed', 403);
    if (account.previous_refresh_hash) {
      // The new tokens have arrived on the phone, so the old one is no longer needed.
      await db.query('update sessions set previous_refresh_hash = null where id = $1', [
        account.session_id,
      ]);
    }
    return {
      id: account.id,
      role: account.role,
      name: account.full_name,
      email: account.email,
      username: account.username,
    };
  }

  /* ---------- registration ---------- */

  /**
   * A rejected worker corrects their details by sending the form again. They prove who they are
   * with the password of the first time. Returns their account, or null for a new worker.
   */
  async function findRejected(form, address) {
    const matches = await db.query(
      `select a.id, a.password_hash, a.profile_photo, w.status, w.cnic_front, w.cnic_back
         from accounts a join workers w on w.account_id = a.id
        where a.email = $1 or a.username = $2 or a.phone = $3 or w.cnic_number = $4`,
      [form.email, form.username, form.phone, form.cnicNumber],
    );
    const [match] = matches;
    if (matches.length !== 1 || match.status !== 'rejected') return null;
    return (await checkPassword(match.id, address, form.password, match.password_hash))
      ? match
      : null;
  }

  async function insertAccount(tx, role, id, form, passwordHash, photo) {
    await tx.query(
      `insert into accounts
         (id, role, full_name, email, username, phone, password_hash, profile_photo, language)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        role,
        form.fullName,
        form.email,
        form.username ?? null,
        form.phone,
        passwordHash,
        photo,
        form.language,
      ],
    );
  }

  async function writeCustomer(tx, id, form, passwordHash, saved) {
    await insertAccount(tx, 'customer', id, form, passwordHash, saved.profilePhoto ?? null);
    await tx.query('insert into customers (account_id, address) values ($1, $2)', [
      id,
      form.address,
    ]);
  }

  async function writeWorker(tx, id, form, passwordHash, saved, rejected) {
    if (rejected) {
      // The status is checked again: Admin may have decided something in the meantime.
      const updated = await tx.query(
        `update workers set status = 'pending', status_reason = null, submitted_at = now()
          where account_id = $1 and status = 'rejected' returning account_id`,
        [id],
      );
      if (updated.length === 0) throw refuseForm({ email: TAKEN });
      await tx.query(
        `update accounts set full_name = $2, email = $3, username = $4, phone = $5,
                profile_photo = $6, language = $7
          where id = $1`,
        [
          id,
          form.fullName,
          form.email,
          form.username,
          form.phone,
          saved.profilePhoto,
          form.language,
        ],
      );
    } else {
      await insertAccount(tx, 'worker', id, form, passwordHash, saved.profilePhoto);
    }
    const values = [
      id,
      form.dob,
      form.city,
      form.address,
      form.trade,
      form.experience,
      form.specialty,
      form.serviceArea,
      form.tools,
      form.cnicNumber,
      form.cnicExpiry,
      saved.cnicFront,
      saved.cnicBack,
      skillsFrom(form.specialty),
    ];
    await tx.query(
      rejected
        ? `update workers set date_of_birth = $2, city = $3, address = $4, trade = $5,
                  years_experience = $6, specialty = $7, service_area = $8, tools = $9,
                  cnic_number = $10, cnic_expiry = $11, cnic_front = $12, cnic_back = $13,
                  skills = $14
            where account_id = $1`
        : `insert into workers (account_id, date_of_birth, city, address, trade, years_experience,
                  specialty, service_area, tools, cnic_number, cnic_expiry, cnic_front, cnic_back,
                  skills)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      values,
    );
  }

  async function register(role, data, address) {
    if (registrations.isReached(address)) throw new Refused('Too many attempts', 429);
    const form = await readForm(role, data);
    const rejected = role === 'worker' ? await findRejected(form, address) : null;
    const id = rejected?.id ?? randomUUID();
    const passwordHash = rejected ? null : await hashPassword(form.password);

    const saved = {};
    const kindOf = (name) => (name === 'profilePhoto' ? 'profile' : 'document');
    const removeAll = (names) =>
      Promise.all(Object.entries(names).map(([name, file]) => files.remove(kindOf(name), file)));
    try {
      for (const [name, bytes] of Object.entries(form.images)) {
        try {
          saved[name] = await files.save(kindOf(name), bytes);
        } catch (error) {
          throw error instanceof Refused ? refuseForm({ [name]: error.message }) : error;
        }
      }
      const write = role === 'worker' ? writeWorker : writeCustomer;
      await db.transaction((tx) => write(tx, id, form, passwordHash, saved, rejected));
    } catch (error) {
      await removeAll(saved);
      const field = error.code === '23505' && UNIQUE[error.constraint];
      throw field ? refuseForm({ [field]: TAKEN }) : error;
    }
    registrations.count(address);
    if (rejected) {
      await removeAll({
        profilePhoto: rejected.profile_photo,
        cnicFront: rejected.cnic_front,
        cnicBack: rejected.cnic_back,
      });
    }
    return id;
  }

  /* ---------- admin ---------- */

  async function createAdmin({ email, name, password }) {
    if (password.length < 8) throw new Refused('Use at least 8 characters', 400);
    await db.query(
      `insert into accounts (id, role, full_name, email, password_hash)
       values ($1, 'admin', $2, $3, $4)`,
      [randomUUID(), name, email.trim().toLowerCase(), await hashPassword(password)],
    );
  }

  /** The token for the cookie of the dashboard, or null. */
  async function loginAdmin(input, address) {
    if (typeof input?.email !== 'string' || typeof input.password !== 'string') {
      throw new Refused('Email and password are needed', 400);
    }
    const email = input.email.trim().toLowerCase().slice(0, 120);
    const [account] = await db.query(
      `select id, password_hash from accounts where role = 'admin' and email = $1`,
      [email],
    );
    const password = input.password.slice(0, 200);
    const key = account?.id ?? `admin:${email}`;
    if (!(await checkPassword(key, address, password, account?.password_hash))) return null;
    return (await openSession(account.id, ADMIN_SESSION_MS, ADMIN_SESSION_MS)).accessToken;
  }

  const listWorkers = () =>
    db.query(
      `select a.id, a.full_name as name, a.profile_photo as photo, w.trade, w.city,
              w.service_area as "serviceArea", w.status, w.submitted_at as "submittedAt"
         from accounts a join workers w on w.account_id = a.id
        order by w.submitted_at desc`,
    ).then((rows) => rows.map((row) => ({ ...row, photo: photoPath(row.photo) })));

  async function getWorker(id) {
    const [row] = await db.query(
      `select a.id, a.full_name as name, a.email, a.username, a.phone, a.profile_photo as photo,
              w.status, w.status_reason as reason, w.submitted_at as "submittedAt",
              w.date_of_birth::text as "dateOfBirth", w.city, w.address, w.trade,
              w.years_experience as "yearsExperience", w.specialty,
              w.service_area as "serviceArea", w.tools, w.cnic_number as "cnicNumber",
              w.cnic_expiry::text as "cnicExpiry", w.cnic_front as "cnicFront",
              w.cnic_back as "cnicBack"
         from accounts a join workers w on w.account_id = a.id
        where a.id = $1`,
      [id],
    );
    if (!row) throw new Refused('Worker not found', 404);
    const decisions = await db.query(
      `select d.to_status as status, d.reason, d.decided_at as "decidedAt", a.full_name as admin
         from worker_decisions d left join accounts a on a.id = d.admin_id
        where d.worker_id = $1 order by d.decided_at desc`,
      [id],
    );
    const document = (name) => (name ? `/admin/api/documents/${name}` : null);
    return {
      ...row,
      phone: showPhone(row.phone),
      photo: photoPath(row.photo),
      cnicFront: document(row.cnicFront),
      cnicBack: document(row.cnicBack),
      decisions,
    };
  }

  /** `submittedAt` is the version of the details the admin was looking at. */
  async function decide(admin, id, { status, reason, submittedAt }) {
    const why = typeof reason === 'string' ? reason.trim().slice(0, 500) : '';
    if (status !== 'approved' && !why) {
      throw new Refused('Write a reason, so the worker knows what is wrong', 400);
    }
    await db.transaction(async (tx) => {
      const [worker] = await tx.query(
        'select status, submitted_at from workers where account_id = $1 for update',
        [id],
      );
      if (!worker) throw new Refused('Worker not found', 404);
      const isSame = new Date(worker.submitted_at).getTime() === Date.parse(submittedAt);
      if (!isSame || !DECISIONS[worker.status].includes(status)) {
        throw new Refused('This worker has changed in the meantime. Please look again.');
      }
      await tx.query('update workers set status = $2, status_reason = $3 where account_id = $1', [
        id,
        status,
        why || null,
      ]);
      await tx.query(
        `insert into worker_decisions (worker_id, admin_id, from_status, to_status, reason)
         values ($1, $2, $3, $4, $5)`,
        [id, admin.id, worker.status, status, why || null],
      );
    });
    return getWorker(id);
  }

  const listCustomers = () =>
    db.query(
      `select a.id, a.full_name as name, a.email, a.phone, a.profile_photo as photo, c.address,
              a.created_at as "joinedAt"
         from accounts a join customers c on c.account_id = a.id
        order by a.created_at desc`,
    ).then((rows) =>
      rows.map((row) => ({ ...row, phone: showPhone(row.phone), photo: photoPath(row.photo) })),
    );

  return {
    register,
    login,
    renew,
    logout,
    authenticate,
    profileOf,
    saveProfile,
    saveSettings,
    findWorkers,
    customerPhotos,
    createAdmin,
    loginAdmin,
    listWorkers,
    getWorker,
    decide,
    listCustomers,
  };
}

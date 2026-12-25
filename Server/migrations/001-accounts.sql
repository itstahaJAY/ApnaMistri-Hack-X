-- One person can have a customer and a worker account with the same email and phone number.
create table accounts (
  id uuid primary key,
  role text not null check (role in ('customer', 'worker', 'admin')),
  full_name text not null,
  -- Lower case, so the same address cannot register twice.
  email text not null,
  username text,
  -- As +923001234567.
  phone text,
  password_hash text not null,
  profile_photo text,
  language text not null default 'en' check (language in ('en', 'ur')),
  created_at timestamptz not null default now(),
  constraint accounts_email_key unique (role, email),
  constraint accounts_username_key unique (role, username),
  constraint accounts_phone_key unique (role, phone)
);

create table customers (
  account_id uuid primary key references accounts (id) on delete cascade,
  address text not null
);

create table workers (
  account_id uuid primary key references accounts (id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'suspended')),
  -- What Admin wrote. The worker reads it.
  status_reason text,
  -- Changes when a rejected worker sends the form again.
  submitted_at timestamptz not null default now(),

  date_of_birth date not null,
  city text not null,
  address text not null,
  trade text not null,
  years_experience integer not null check (years_experience between 0 and 60),
  specialty text not null,
  service_area text not null,
  tools text not null,
  -- 13 digits.
  cnic_number text not null,
  cnic_expiry date not null,
  -- Files only Admin can open.
  cnic_front text,
  cnic_back text,

  -- What the worker shows to customers and can change in the app.
  skills text[] not null default '{}',
  about text not null default '',
  -- Null until the first customer has rated a job.
  rating numeric(2, 1),
  job_count integer not null default 0,
  constraint workers_cnic_key unique (cnic_number)
);
create index workers_status on workers (status, submitted_at);

-- Every decision of an admin about a worker.
create table worker_decisions (
  id bigint generated always as identity primary key,
  worker_id uuid not null references accounts (id) on delete cascade,
  admin_id uuid references accounts (id) on delete set null,
  from_status text not null,
  to_status text not null,
  reason text,
  decided_at timestamptz not null default now()
);
create index worker_decisions_worker on worker_decisions (worker_id, decided_at);

-- Only hashes of the tokens are kept, so a copy of the database lets nobody in.
create table sessions (
  id uuid primary key,
  account_id uuid not null references accounts (id) on delete cascade,
  access_hash text not null unique,
  access_expires_at timestamptz not null,
  refresh_hash text not null unique,
  -- The token before the last renewal. It works until the new one was used, in case the answer
  -- with the new one never reached the phone.
  previous_refresh_hash text unique,
  expires_at timestamptz not null
);
create index sessions_account on sessions (account_id);

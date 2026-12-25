-- What a worker sets in the app.
alter table workers add column online boolean not null default true;
-- By weekday: { "Monday": { "working": true, "from": "9:00 AM", "to": "7:00 PM" }, … }. Null: the default.
alter table workers add column working_hours jsonb;
alter table workers add column monthly_goal integer not null default 40000;

-- The bookings and support queries, as one JSON text that is written after every step.
create table app_state (
  name text primary key,
  data text not null,
  saved_at timestamptz not null default now()
);

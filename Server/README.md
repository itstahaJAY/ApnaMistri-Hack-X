# Apna Mistri server

The backend of the Customer app and the Worker app: accounts, registration, bookings, chat, ratings,
earnings, support and the Admin dashboard. Needs Node.js 22 or newer.

The folders `Server`, `Customer/customer-app` and `Worker/worker-app` have to stay next to each other:
the server shows the registration pages of the two apps.

## Run everything on one computer

The computer and the phones must be on the same Wi-Fi (or the same phone hotspot).

The first time only, in the `Frontend` folder:

```powershell
npm --prefix Server install
```

Then open three terminals in the `Frontend` folder:

```powershell
npm --prefix Server start
```

```powershell
cd Customer/customer-app; npx expo start --port 8081
```

```powershell
cd Worker/worker-app; npx expo start --port 8082
```

The server prints its address, like `http://192.168.1.5:4000`. Open it in the browser of each phone: when
the page does not open, the phone cannot reach the computer (see below). Then scan the QR codes in
Expo Go.

`npm --prefix Server run fresh` starts without the earlier bookings and chat photos. Accounts stay.
To start with nothing at all, stop the server and delete the folder `Server/data`.

## Accounts

A new database on this computer gets made-up accounts, see `demo-accounts.mjs`: one customer, an
admin, five approved workers, and workers who are pending, rejected and suspended. Everyone who can read this
folder knows their password, so use only made-up names and CNICs here.

- **Register:** the button in each app opens `/register/customer/` or `/register/worker/`.
- **Admin:** `/admin/` on the server. A worker can log in after an admin approved them there. A
  suspended worker is logged out within seconds.
- **Rejected:** the worker sends the form again, with the same password.

## What works

- **Scheduled booking:** customers see every approved worker of a category who has a free hour in the
  chosen time: request → Interested → price offers → time → job → rating.
- **Urgent booking:** the customer sees the workers who are online and sends the request to one of
  them. It is confirmed as soon as the price is agreed.
- **The job:** chat with photos → on the way → arrived → start → done → confirmed → rating.
- **Requests that nobody answers** end after 30 minutes (urgent) or 24 hours (scheduled).
- **Worker app:** online status, working hours, monthly goal, earnings, job count and rating are saved.
- **Support:** customers and workers send a query, and an admin answers it on the Support page.

The starting price is a simple rule from the trade and the years of experience, see `prices.mjs`. It is
not a machine learning model, although the apps call it an ML price.

Not built yet: AI (voice and photos, danger alerts, a learned price), real maps, distances and live
location, calls, push notifications while the app is closed, sending an urgent request to several
workers at once, and closing a support query.

## Settings

Environment variables. None is needed on this computer.

| Name | What it does |
| --- | --- |
| `DATABASE_URL` | Uses this PostgreSQL server instead of the database in `data/db`. No demo accounts are added |
| `DATA_DIR` | Where the photos and the local database are. `data` when not set |
| `PORT` | 4000 when not set |
| `BEHIND_PROXY=1` | For a host like Azure App Service: reads the address of the sender from the proxy |

Create the first admin of a new database with `npm run create-admin`. With the local database, stop
the server first.

## When a phone cannot connect

- Use a phone hotspot. Many office and university networks keep devices apart.
- Allow Node.js through the Windows firewall, for private and public networks.
- Start Expo in its normal LAN mode, not with `--tunnel` or `--localhost`: the apps look for the
  server on the computer that Expo runs on. For another address, set `EXPO_PUBLIC_SERVER_URL`
  before `npx expo start`.

## Files

- `server.mjs`: the routes, and saving the bookings and support queries to the database.
- `accounts.mjs`, `registration.mjs`: login, sessions, profile, decisions of an admin, and the checks
  on the forms.
- `bookings.mjs`: the rules of a booking. The server checks every step.
- `support.mjs`: support queries and their chat.
- `prices.mjs`: the starting price of a worker.
- `db.mjs`, `migrations/`: the database. A new file in `migrations` runs once, at the next start.
- `files.mjs`: photos. CNIC photos go only to an admin.
- `admin/`: the dashboard.
- Tests: `npm test`, and `npm run test:pg` for the same account tests over a PostgreSQL connection.

## Before real people use it

- Run it over HTTPS. On this computer passwords and CNIC photos travel over the Wi-Fi unprotected.
- Run only one copy of the server: it keeps the bookings in memory and saves them all as one row in the
  table `app_state`.

# Apna Mistri server

The backend of the Customer app and the Worker app: accounts, registration, the Admin dashboard, and
one live path for scheduled bookings. Needs Node.js 22 or newer.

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
admin, and workers who are approved, pending, rejected and suspended. Everyone who can read this
folder knows their password, so use only made-up names and CNICs here.

- **Register:** the button in each app opens `/register/customer/` or `/register/worker/`.
- **Admin:** `/admin/` on the server. A worker can log in after an admin approved them there. A
  suspended worker is logged out within seconds.
- **Rejected:** the worker sends the form again, with the same password.

## The live booking path

In the Customer app, make a **Scheduled** booking and choose **Usman Ahmed**: that is the worker
account `approved`. Then: request → Interested → price offers → time → chat and photos → on the way →
arrived → start → done → confirmed → rating.

Not built yet, and played by the apps themselves: bookings with any other worker, urgent bookings, the
sample requests and earnings in the Worker app, the map, calls, support and push notifications. A
worker who registers can log in and edit their profile, but customers cannot find them yet.

## Settings

Environment variables. None is needed on this computer.

| Name | What it does |
| --- | --- |
| `DATABASE_URL` | Uses this PostgreSQL server instead of the database in `data/db`. No demo accounts are added |
| `DATA_DIR` | Where the photos, the bookings and the local database are. `data` when not set |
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

- `server.mjs`: the routes, and saving the bookings to `data/bookings.json`.
- `accounts.mjs`, `registration.mjs`: login, sessions, profile, decisions of an admin, and the checks
  on the forms.
- `bookings.mjs`: the rules of a booking. The server checks every step.
- `db.mjs`, `migrations/`: the database. A new file in `migrations` runs once, at the next start.
- `files.mjs`: photos. CNIC photos go only to an admin.
- `admin/`: the dashboard.
- Tests: `npm test`, and `npm run test:pg` for the same account tests over a PostgreSQL connection.

## Before real people use it

- Run it over HTTPS. On this computer passwords and CNIC photos travel over the Wi-Fi unprotected.
- Bookings are still in a file. They move to the database with the next stage.

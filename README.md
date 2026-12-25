# Apna Mistri

**Find a skilled worker near you, agree on a fair price, and follow the job until it is done.**

Apna Mistri ("our handyman") connects households in Pakistan with verified plumbers, electricians, carpenters, painters, AC technicians and masons. It has two mobile apps, an Admin dashboard and one backend that keeps them all in step. The apps and the registration pages are in English and Roman Urdu.

| Part | Folder | Built with |
| --- | --- | --- |
| Customer app | [`Customer/customer-app`](Customer/customer-app) | Expo, React Native, TypeScript |
| Worker app | [`Worker/worker-app`](Worker/worker-app) | Expo, React Native, TypeScript |
| Backend and Admin dashboard | [`Server`](Server) | Node.js, PostgreSQL |
| Proposal | [Apna-Mistri-Hackathon-Proposal.pdf](Apna-Mistri-Hackathon-Proposal.pdf) | |

## Features

**Customers**
- Register, log in and edit a profile with a photo
- **Scheduled booking:** choose a verified worker and a free hour in the next seven days
- **Urgent booking:** see the workers who are online now and send one of them the job
- Price bidding in a chat, with offers and counteroffers from both sides
- Chat with photos, live job status, approval of the start and the end, and a rating
- 24/7 Support chat with an admin

**Workers**
- Registration with CNIC photos, checked by an admin before the first login
- Live job requests, price offers and time proposals
- Online status, weekly working hours and a schedule that prevents double bookings
- Job steps: on the way → arrived → started → completed
- Earnings, monthly goal, job count and rating, worked out from real completed jobs

**Admin**
- Approve, reject or suspend workers, with their documents
- See customers and every booking, and answer support queries

## AI Assistant

> **Status: designed, in development.** The Urgent Booking flow that it extends is working. The photo analysis and automatic booking described here are the next release and are not in the code yet.

The AI Assistant turns Urgent Booking into one step: **take a picture of the problem, and the assistant does the rest.** Nobody has to know which kind of worker they need, or describe a fault they don't understand.

```mermaid
flowchart LR
  A[Customer takes a photo] --> B[Vision model reads the image]
  B --> C[Category and description of the problem]
  B --> D[Safety steps until the worker arrives]
  C --> E[Online workers of that category]
  E --> F[Ranking by price, distance and rating]
  F --> G[Best worker is booked]
  G --> H[Live job in both apps]
```

1. **Photo.** The customer photographs the problem, for example a leaking pipe or a burnt socket.
2. **Image understanding.** A vision model returns the category, a short description, how urgent it is, and how sure it is. When it is not sure, it asks the customer.
3. **First measures.** The customer sees what to do right now, such as "close the main valve" or "switch off the breaker and don't touch the socket". Dangerous situations show a warning first.
4. **Matching.** The backend takes the verified workers of that category who are online and free, and ranks them by price, distance and rating.
5. **Automatic booking.** The best match gets the request. If they don't answer in time, it goes to the next one.

| Step | Builds on | State |
| --- | --- | --- |
| Photo upload and storage | Chat photos in `Server/files.mjs` | Working |
| Verified workers who are online, by category | `GET /workers` | Working |
| Urgent request, price and confirmation | `POST /bookings`, `Server/bookings.mjs` | Working |
| Live job, chat and rating | `GET /state` | Working |
| Image analysis and first measures | Vision model behind the backend | In development |
| Ranking by distance | Location of phones and workers | In development |
| Automatic choice and the next worker in line | Matching on the backend | In development |

The model is called only from the backend, so its key never reaches a phone.

## Architecture

```mermaid
flowchart TB
  C[Customer app] -- HTTP + token --> API
  W[Worker app] -- HTTP + token --> API
  A[Admin dashboard] -- HTTP + cookie --> API
  R[Registration pages] --> API
  subgraph Server
    API[Routes<br/>server.mjs]
    API --> ACC[Accounts and approval<br/>accounts.mjs, registration.mjs]
    API --> BOOK[Booking rules<br/>bookings.mjs]
    API --> SUP[Support<br/>support.mjs]
    API --> FILES[Photos and documents<br/>files.mjs]
    ACC --> DB[(PostgreSQL)]
    BOOK --> DB
    SUP --> DB
  end
```

- **The server owns the rules.** Every step of a booking is checked in `bookings.mjs`. The apps only show the result, so both sides always see the same state.
- **Live updates.** Each app asks `GET /state` once a second and gets an answer only when something changed. Events become notifications in the app.
- **Database.** Any PostgreSQL server through `DATABASE_URL`, for example Azure Database for PostgreSQL. Without it, an embedded PostgreSQL (PGlite) runs in the project folder. Migrations run at the start.
- **Security.** Hashed passwords, access tokens of 15 minutes with renewal, limits on login attempts, and CNIC photos that only an admin can open.

### Life of a booking

```mermaid
stateDiagram-v2
  [*] --> New: customer sends a request
  New --> Negotiating: worker is interested
  New --> Closed: declined or no answer in time
  Negotiating --> PriceAgreed: scheduled booking
  Negotiating --> Confirmed: urgent booking
  Negotiating --> Closed: no agreement
  PriceAgreed --> Confirmed: both agree on the time
  Confirmed --> OnTheWay --> Arrived
  Arrived --> InProgress: customer confirms the start
  InProgress --> Completed: customer confirms the end
  Completed --> [*]: rating
```

### Main API

| Route | Who | What |
| --- | --- | --- |
| `POST /auth/login`, `/auth/renew`, `/auth/logout` | Both apps | Sessions |
| `GET /me`, `POST /me`, `POST /me/settings` | Both apps, settings for workers | Profile, online status, working hours, goal |
| `GET /workers?category=` | Customer | Verified workers with price, rating and free times |
| `GET /state` | Both apps | Bookings, support and events |
| `POST /bookings`, `POST /bookings/:id/steps` | Customer, both apps | New request, and every step after it |
| `POST /support`, `POST /support/:id/messages` | Both apps | Support chat |
| `/admin/` | Admin | Dashboard |

## Run it

You need Node.js 22 or newer and Expo Go on the phones. Computer and phones must be on the same Wi-Fi. Install once:

```
npm --prefix Server install
npm --prefix Customer/customer-app install
npm --prefix Worker/worker-app install
```

Then start each part in its own terminal, from this folder:

```
npm --prefix Server start
cd Customer/customer-app && npx expo start --port 8081
cd Worker/worker-app && npx expo start --port 8082
```

Scan the QR codes with Expo Go. The Admin dashboard is at `http://localhost:4000/admin/`. A new local database gets demo accounts with made-up people, see [`Server/demo-accounts.mjs`](Server/demo-accounts.mjs). More help is in [`Server/README.md`](Server/README.md).

Tests of the backend: `npm --prefix Server test`.

## Next steps

- The AI Assistant above
- Real maps, distances and live location
- Calls, and push notifications while the app is closed
- Hosting on Azure

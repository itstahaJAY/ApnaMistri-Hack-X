# Customer app: what the backend needs to provide

> **Demo server:** scheduled bookings with Usman Ahmed already run through `Server/` (see
> `Server/README.md`). The app side is in `src/live/`: `useLiveBookings.ts` sends each step and turns the
> events of the other side into notifications. Everything below still holds for the rest: the
> `later` timers only play the sample workers, sample requests and urgent bookings.

The app is frontend only. Every place that fakes something is marked `BACKEND(tag)` in the code.
Everything lives in memory (`src/state/CustomerProvider.tsx`) and is gone when the app restarts.

| Tag | Where | Needed |
| --- | --- | --- |
| `sample-data` | `data/workers.ts`, `data/profile.ts` | Real workers, and the name, phone number and address from the customer's registration |
| `auth` | `services/auth/` | A mock server checks made-up accounts (`mock/demoAccounts.ts`) and accepts made-up tokens. Implement `AuthApi` (login, renew, logout), export it from `index.ts` and delete the `mock` folder |
| `registration-portal` | `registration-web/`, `utils/openRegistration.ts` | Register opens the page in `registration-web` from the development computer (`npm run registration`, port 8091). It checks the details, but Register sends nothing. Send the form in `submitRegistration` (`registration-web/script.js`), host the page over HTTPS and set `EXPO_PUBLIC_REGISTRATION_URL` to its address |
| `maps` | `components/MapArtwork.tsx`, `components/LocationPicker.tsx` | A real map, address search, and the address of a moved pin |
| `matching` | `app/(customer)/book/index.tsx` | Urgent search: offers arrive one by one, and stop while the search is paused or a negotiation is open |
| `nearby-workers` | `services/workers/` | Find workers by category, nearest first. Implement `WorkersApi.findNearby`, export it from `index.ts` and delete the `mock` folder. Now five sample workers with fixed distances answer |
| `availability` | `utils/bookingTimes.ts` | Only the one-hour slots the worker is really free in; now every slot in the window is shown |
| `negotiation` | `state/useNegotiation.ts` | Urgent booking: the worker's real answer to a counteroffer; now they always agree after 2.5 seconds |
| `worker-reply` | `data/bookings.ts` (`demoReplies`), `state/useBookingFlow.ts` | The worker's real answer to a scheduled request: interested with a price, or declined. Now each sample worker has a fixed answer after 6 seconds |
| `price-reply` | `state/useBookingFlow.ts` | The worker's answer to a counteroffer: agree, or send another price |
| `time-reply` | `state/useBookingFlow.ts` | The time the worker sends after the price is agreed, and their answer to a time the customer proposes |
| `time-limit` | `state/useBookingFlow.ts` | The server should own the 2-minute deadline and count the missed ones; the phone only shows them |
| `request-ended` | `state/useBookingFlow.ts` | Tell the worker when the customer stops a price talk |
| `job-events` | `state/useJobFlow.ts` | The worker departs, arrives, asks to start and marks the work done by themselves after fixed times. Send the real events, and tell the worker when the customer confirms the start, answers "Not yet" or confirms completion |
| `live-location` | `components/job/JobMapCard.tsx`, `data/job.ts` | The worker's real position from departure until arrival; now a sample trip of 25 seconds is played |
| `ratings` | `state/useJobFlow.ts` | Saving the stars (1 to 5, once per job) and updating the worker's rating |
| `messages` | `state/useBookingFlow.ts` | Sending and receiving chat messages. Each new message from the worker also needs a notification, which is what marks its chat as unread |
| `support` | `state/useSupportFlow.ts` | Saving a query for the Admin dashboard and returning its reference ID. Refuse a second query in the same category |
| `support-accept` | `state/useSupportFlow.ts` | Admin accepting a query, which opens its chat; now it happens by itself after 15 seconds |
| `support-chat` | `state/useSupportFlow.ts` | Messages both ways between the customer and Admin |
| `unsaved-changes` | `screens/ProfileScreen.tsx` | Not the backend's: leaving the Profile tab while editing drops the changes without a warning |
| `storage` | `state/CustomerProvider.tsx` | Saving and loading the profile, bookings, support queries, messages and notifications |
| `push-alerts` | `state/CustomerProvider.tsx` | Push notifications for when the app is closed, above all for the countdown |
| `photos` | `components/ChatComposer.tsx` | Uploading chat photos |
| `calls` | `state/useCall.ts` | Voice calls both ways. The ringing screen for a call from the worker is ready; when one comes in, open `/call/<booking ID>?incoming=1`. Nothing opens it until then |

## Booking

`Booking` in `src/data/bookings.ts` keeps the worker, category, location, slot and description
together. `slot` is exactly the time the customer picked, never the whole search window.

- `waiting`: a scheduled request was sent. It is **not** confirmed. The worker's interest starts a
  negotiation, it does not confirm the booking.
- `negotiating`: the worker is interested. The chat is open and the price is discussed.
- `timePending`: the price is agreed, the time is not. The worker sends a time (`proposal`): the
  requested one or another. It is never shown as confirmed before the customer accepts it.
- `confirmed`: the price and the time are agreed, and the chat and calls are open. `slot` is then
  the agreed time.
- `declined`: the worker is not interested.
- `ended`: no price was agreed, or the customer missed three countdowns.

"Not yet" to a time means the customer has to propose another one within 2 minutes
(`NEW_TIME_LIMIT_MS`). The worker accepts it or asks for another, which starts a new countdown.
Only missed countdowns count (`MAX_MISSED_REPLIES` = 3), not "Not yet" answers. Support is offered
after a missed countdown or the third "Not yet". A confirmed booking never ends by itself.

After `declined` or `ended` the customer can choose another worker from the same search, or edit it.
That worker stays in the results, switched off, until the category or the time changes. The new
request takes the place of the old one in the Bookings tab.

The job itself is `Booking.job` in `src/data/job.ts`: confirmed, departed, arrived, inProgress,
completionRequested, completed. The timer starts when the customer confirms the start and stops when
the worker marks the work done. "Not yet" to a start only means the worker waits and asks again. The
job is completed only when the customer confirms it; then the chat and calls are closed and the
customer can rate the worker. The customer pays the worker directly, outside the app: there is no
payment step and nothing to track (product owner, Dec 15, 2026).

Everything a worker or Admin does becomes a notification (`src/data/notifications.ts`): first a banner, then an
entry in the Notifications screen. It is read once the customer opens its chat, or with "Mark all
as read". A chat in the Messages tab is unread while there is an unread notification about it. A
request that is removed or replaced takes its notifications with it.

Sample workers, to see every path with a scheduled request: Usman agrees to everything, Tariq sends
another price and time and refuses the first proposed time, Bilal declines.

## Services

The seven categories in `src/data/categories.ts` are the trades a worker can choose in the Worker app
(`TRADES` in its `src/data/profile.ts`) and in the worker registration form. Change all three
together, and use the same names on the server.

## Find workers

Find Workers and the search bar on Home open the same screen (`/book/find`). The customer searches by
service category only; there are no filters. Suggestions come from the names and job words in
`src/data/categories.ts`.

The server finds the verified workers of the category, works out the distance to the customer and
decides the order, nearest first. The app shows the list as it comes and never sorts it. For each
worker it needs the area, the distance in km and the next free hours (`NearbyWorker` in
`src/data/workers.ts`). For now the app sends the saved address as the customer's location. Nearest to
the customer's *current* location needs the phone's position, which comes with the real map (`maps`).

"View profile" continues as a scheduled booking for the hours the worker is free. "Rate: Standard
schedule rates" on the cards is fixed text from the design.

## Login and registration

Anyone who is not logged in sees the welcome screen: the logo and **Continue**, then **Login** and
**Register**. Register opens a website, like in the Worker app. The form has `fullName`, `phone`,
`address`, `email`, `password` and an optional `profilePhoto` (image). The app shows the customer's
initials until the server returns a photo. The server has to check everything again, limit the size
of the photo, and refuse an email or phone number that is already used. The page still needs a
sending state and messages for a failed or refused registration. A customer needs no approval and logs in with the email. The page ends with a
link to `amcustomer://welcome?from=registration`; for Expo Go the app adds its own address as
`returnTo`.

The app keeps only the tokens, in encrypted phone storage, and never the password. It renews them when
it opens and a minute before the access token ends. When the server can't be reached the customer
stays logged in, so calls need a timeout and must fail, not answer `expired`.

## Profile and support

The customer can change their name and saved address. A new booking starts with that address; bookings
already made keep theirs. The phone number comes from registration and only Admin can change it.

Support follows the same rules as in the Worker app: the customer picks a category, adds optional
details and raises a query. Each category can be used once. There is no chat until Admin accepts the
query, and every accepted query gets its own chat, apart from the chats with workers. The app has no
"resolved" step, so a used category stays blocked until the backend adds one.

## Language

The app is in English and Roman Urdu (`src/i18n/`). The choice is saved on the phone only.

- **Server values stay English:** categories, trades, statuses and support topics are sent and stored with their English names; the app translates them when it shows them.
- **Notifications and system messages:** now the app writes them itself, in the chosen language. The server should store the language of each account, so that push notifications arrive in it.
- **What people type** (messages, job descriptions, names, addresses, the admin's reason) is never translated. Only the sample texts have a translation.
- **Registration page:** the app opens it with `?lang=en` or `?lang=ur`. Keep that parameter on the official website.

## Open points

- Whether Admin can block a customer. The Worker app has account statuses, this app has none.
- What happens when a worker never answers a scheduled request. No time limit is decided.
- An urgent booking has a time window here. The Worker app shows urgent jobs as "Immediate", without
  a time. The API should settle on one.
- "Estimated price" on scheduled requests is the worker's sample offer until the server sends one.
- Trusted Professionals on Home is only a banner by decision. It opens nothing.

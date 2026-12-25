# Apna Mistri: Backend Handoff (Worker app)

> **Demo server:** scheduled bookings with Usman Ahmed already run through `Server/` (see
> `Server/README.md`). The app side is in `src/live/`: `useLiveRequests.ts` sends each step and turns the
> events of the other side into notifications. Everything below still holds for the rest: the
> `later` timers only play the sample workers, sample requests and urgent bookings.

The Worker app is frontend only. Everything that needs a server, or the customer's phone, is simulated so the screens can be used and reviewed. This file lists what the backend has to replace or add.

Every spot is marked in the code. Search `src/` for `BACKEND(` to see them all, or for one tag name, e.g. `price-reply`.

How to run the app is in [README.md](README.md).

## Booking workflow

The server has to keep both apps in the same step.

1. **Request.** Urgent Booking goes to nearby workers; a scheduled one goes to the worker the customer picked, for a slot that worker has free in the next seven days. The worker sees the service, time, area, job description and an estimated price, which is only the opening price.
2. **Interested** opens the shared price chat. It does not accept or confirm the booking. **Not Interested** declines it, and the customer is told.
3. **Price, then time.** For a scheduled booking the worker can propose another time once the price is agreed, never before. A time counts as confirmed only after the customer accepts it.
4. **Confirmed** blocks the slot in the worker's schedule. The price chat stays readable in the job chat.
5. **Job:** Confirmed, Departed, Arrived, In progress, Completed. Location is shared from departure until arrival only. The timer starts only after the customer approves the start, and the job is completed only after the customer confirms it. Then chat and calls are closed and the customer can rate the worker.

## 1. Simulated now: replace with the real thing

| Tag | What the app does now | What the backend has to do | Where |
| --- | --- | --- | --- |
| `sample-data` | Requests, bookings, notifications, profile and schedule are fixed examples | Return them from the API in the same shapes (the types are in the same files) | `src/data/*.ts` |
| `storage` | All changes live in memory and reset on reload, except the payments and the monthly goal (see `earnings`) | Save and load the worker's state | `src/state/WorkerProvider.tsx` |
| `price-reply` | The customer answers the first offer after 2.5 s with about 92% of it, then accepts the next one | Send the worker's offer; deliver the customer's counteroffer or acceptance | `src/state/useRequestFlow.ts` |
| `time-reply` | The customer answers a time after 3.5 s; new times come from a fixed script | Deliver approval, "Not yet" and new times; run the 2-minute deadline on the server; end the request after 3 missed deadlines | `src/state/useRequestFlow.ts`, `demoTimeReplies` in `src/data/requests.ts` |
| `start-approval` | The customer approves the job start after 2.5 s | Start the timer only when the customer really approves | `src/state/useJobFlow.ts` |
| `completion-approval` | The customer confirms completion after 6 s | Complete the job only when the customer confirms | `src/state/useJobFlow.ts` |
| `messages` | Sent messages stay on the phone and customers never write back | Deliver messages both ways. Refuse new ones once the job is completed, and keep the whole conversation on record | `useRequestFlow.ts`, `useJobFlow.ts`, `src/data/job.ts` |
| `photos` | A photo sent in a chat is picked for real, but stays on this phone and is gone after a reload | Upload the file, send its URL in the message (`image` in `ChatMessage`) and show it to the other side. Check the type and size on the server: images only | `src/utils/chooseImage.ts`, `src/components/ChatComposer.tsx` |
| `calls` | The phone icon in a job chat opens a call screen where the customer "answers" after about 4 s. No one is called and there is no sound. The customer also calls the worker once, 8 s after "Ready to Depart", and the call rings until it is answered or declined | Connect a calling service: ring the other side both ways, report answered, declined, missed and ended calls (close the ringing screen when the caller gives up), carry the sound, and apply mute and speaker. Refuse calls once the job is completed. Ask for the microphone permission (it is turned off in `app.json` for now) | `src/state/useCall.ts`, `src/state/useIncomingCalls.ts`. `src/screens/CallScreen.tsx` is made for both apps |
| `earnings` | Today, month, lifetime and the job count are calculated from the agreed prices of completed jobs: sample data plus the jobs completed in the app. They are saved on this phone only, like the monthly goal | Return the worker's completed jobs with their agreed price and completion time, and the totals of older jobs (`sampleEarlierTotals`). Save the monthly goal with the account. The worker can change the goal, never the earnings. **No payment tracking:** the customer pays the worker directly when the job is done, so there is no paid or unpaid status (product owner, Dec 15, 2026) | `src/data/earnings.ts`, `src/state/useEarnings.ts`, `src/state/useJobFlow.ts` |
| `auth` | A mock server checks made-up accounts (`demoAccounts.ts`), approves the pending one by itself after 20 s and accepts made-up tokens | Implement `AuthApi` (login, renew, logout) against the real server and export it from `src/services/auth/index.ts`, then delete the `mock` folder. Section 5 has the rules | `src/services/auth/` |
| `registration-portal` | "Register as a Worker" opens the registration page in `registration-web` from the development computer (`npm run registration`). The form checks the details on the page, but Submit sends nothing | Send the form in `submitRegistration` (`registration-web/script.js`) to the server, host the page over HTTPS and set `EXPO_PUBLIC_REGISTRATION_URL`. See section 5 | `registration-web/`, `src/utils/openRegistration.ts` |
| `live-location` | A drawn map plays a 90-second trip | Share the phone's GPS position from "Ready to Depart" until "I've Arrived" | `src/components/job/EnRouteMapCard.tsx` |
| `support` | A support query is "received" after 0.9 s with a made-up reference ID. Queries are kept until the app reloads | Save the category and details for the Admin dashboard and return the reference ID (`referenceId: null` hides it). Refuse a second query in the same category. Add an error message for a failed send | `src/state/useSupportFlow.ts`, types in `src/data/support.ts` |
| `support-accept` | Admin accepts every query 15 s after it was received | Accept a query only when an admin does so in the dashboard, then open its chat and notify the worker | `src/state/useSupportFlow.ts` |
| `support-chat` | Admin sends a greeting, and answers the worker's first message after 3 s | Deliver messages both ways between the worker and the admin dashboard | `src/state/useSupportFlow.ts` |
| `calendar` | "Today" is always Saturday, Dec 13 | Build the seven bookable days from the real date | `src/data/schedule.ts` |

## 2. Not handled yet: left for the backend phase

| Tag | What happens now | What is expected | Where |
| --- | --- | --- | --- |
| `booking-status` | Every booking card says "Confirmed", also under Present and Past | Show the job's real status. The stage is already known: `sessionFor(id).stage` | `src/components/BookingCard.tsx` |
| `online-status` | Go Online / Go Offline asks for confirmation, then only changes its own button | Save the status and stop new requests while the worker is offline | `src/app/(worker)/index.tsx` |
| `home-stats` | Home shows a fixed location and completion rate | Return the worker's real values | `src/app/(worker)/index.tsx` |
| `unsaved-changes` | Leaving Edit Profile or My Schedule drops changes without a warning; a blank name can be saved | Warn before leaving; reject a blank name in the app and on the server | `src/screens/EditProfileScreen.tsx`, `src/screens/ScheduleScreen.tsx` |
| `working-hours` | A time proposed by the customer is only checked against other bookings | Also check it against the worker's working hours | `findConflict` in `src/state/WorkerProvider.tsx` |
| `push-alerts` | A banner shows each alert while the app is open, and it is saved in Notifications | Send a push notification when the app is closed or in the background, and open the same chat from it | `notify` in `src/state/WorkerProvider.tsx` |
| `support` | A query is never closed, so its category stays blocked | Let Admin resolve a query, which frees its category and closes its chat. See section 4 | `src/app/(worker)/support/new.tsx` |
| `start-refused` | The worker only gets a "yes" to "Request to start job". The customer's screen also has **Not yet** | Deliver the "Not yet". Show "Customer isn't ready yet" and let the worker ask again (set `startRequested` back to false). No new time is negotiated here | `requestStart` in `src/state/useJobFlow.ts`, `src/screens/JobChatScreen.tsx` |
| `request-withdrawn` | When the customer picks another worker or cancels before a price is agreed, the worker hears nothing and keeps waiting | Tell the worker. Set the request to `ended`, close its chat with "This request is closed" and send a notification (the `requestEnded` kind exists) | `src/state/useRequestFlow.ts`, `src/screens/NegotiationScreen.tsx` |
| `completion-unanswered` | When the customer never confirms, the job stays on "Awaiting Customer" and is never counted in the earnings | Decide what happens after a while (remind the customer, or let Admin complete the job) and give the worker a **Contact support** button there | `requestCompletion` in `src/state/useJobFlow.ts`, `CompletionRequestedCard` in `src/components/job/JobStatusCards.tsx` |
| `current-job` | Once a job has started, Home shows the next booking and the running job is only under Bookings > Present | Return the running job and show it on Home as "Current job", with its real stage | `booking` in `src/app/(worker)/index.tsx`, `src/state/useBookingPeriods.ts` |
| `job-address` | The worker only sees the area, e.g. "DHA Phase 5, Lahore" | Return the full address and map position once the booking is confirmed, not before. Show them in the job chat with an **Open in Maps** button | `Booking` in `src/data/bookings.ts`, `src/components/job/JobStatusCards.tsx` |
| `decline` | "Not Interested" only closes the request on this phone | Notify the customer, who can choose another worker or edit the search | `src/state/useRequestFlow.ts` |

## 3. Decided edge cases: no rule for now

The app does nothing special in these cases. Don't add a rule without asking the product owner.

- A worker cancelling a confirmed booking, or leaving after the price is agreed.
- A worker taking an urgent job while another is in progress, or departing days early.
- A worker marking a day off that already has a confirmed booking: the booking stays.

## 4. Support: the current rules

These replace the support rules in the older documents (decided Dec 15, 2026):

1. The worker picks an issue category, adds optional details and taps **Raise a Query**. The query goes to the Admin web dashboard.
2. Once a query exists, 24/7 Support lists the worker's queries and their status, with **Raise Another Query**. Earlier queries are never overwritten.
3. A worker can raise one query per category. A second one in the same category is refused with a message; other categories stay open.
4. There is no chat until Admin accepts the query. Each accepted query then gets its own official Admin Support chat in Chats, apart from the job chats.

**Closing a query is the backend's job** (product owner, Dec 15, 2026). The app has no "resolved" step, so for now a used category stays blocked and support chats stay open. If Admin can resolve a query, the backend phase has to:

- add a resolved state to `SupportStatus` in `src/data/support.ts` and set it from the Admin dashboard;
- free the category again: `raised` in `src/app/(worker)/support/new.tsx` currently counts every query;
- refuse new messages in that chat and show it as closed: `closed` in `src/state/useChats.ts`, and the composer in `src/screens/SupportChatScreen.tsx`.

## 5. Registration and login

Registration happens on a website, not in the app (product owner, Dec 15, 2026). The website collects the personal details, CNIC, documents and profile photo, and sends them to the Admin dashboard. The profile photo can't be changed afterwards in the MVP, so Edit Profile has no option for it.

- **Who gets in:** only an `approved` worker. The server decides this on every login and renewal; the app never works out a status by itself.
- **Rejected:** send the reason Admin wrote; the worker sees it. The app then points to the website to correct the details, so the website must accept a second submission.
- **Session:** the app keeps only the tokens, in encrypted phone storage, and never the password. It renews them when the app opens and a minute before the access token ends. `renew` must check the status again, so a suspended worker is logged out then.
- **Logged out:** only after `expired` or `restricted`, or when the worker taps Log out. When the server can't be reached the worker stays logged in, so calls need a timeout and must fail, not answer `expired`.
- **Saved data:** payments and the monthly goal are saved on the phone without a worker ID (`src/state/useEarnings.ts`). Keep them per worker once there are real accounts.
- **Back to the app:** the website should end with a link to `amworker://welcome?from=registration`. This works in an installed build. For Expo Go, the app adds its own address to the link as `returnTo`.
- **Registration form:** `registration-web/index.html` is plain HTML, CSS and JavaScript. `submitRegistration` gets a `FormData` with `profilePhoto`, `fullName`, `dob`, `phone`, `city`, `address`, `trade`, `experience`, `specialty`, `serviceArea`, `tools`, `cnicNumber`, `cnicExpiry`, `cnicFront`, `cnicBack`, `email`, `username` and `password`. The server has to check everything again, limit the size of the photos, and refuse a username, email, phone number or CNIC that is already used. The page still needs a sending state and messages for a failed or refused submission.
- **Services:** workers and customers use the same seven: Plumber, Electrician, Carpenter, Painter, AC Technician, Mason, Repair & Maintenance. The list is in `TRADES` in `src/data/profile.ts`, in the registration form and in the Customer app's `src/data/categories.ts`. Change all three together, and use the same names on the server.

The Admin dashboard prototype doesn't fully match yet: it says "Accepted" where the app expects `approved`, has no way to suspend a worker, and one sample support reply tells workers to re-upload their CNIC inside the app, while that now happens on the website.

## 6. Language

The app is in English and Roman Urdu (`src/i18n/`). The choice is saved on the phone only.

- **Server values stay English:** categories, trades, statuses and support topics are sent and stored with their English names; the app translates them when it shows them.
- **Notifications and system messages:** now the app writes them itself, in the chosen language. The server should store the language of each account, so that push notifications arrive in it.
- **What people type** (messages, job descriptions, names, addresses, the admin's reason) is never translated. Only the sample texts have a translation.
- **Registration page:** the app opens it with `?lang=en` or `?lang=ur`. Keep that parameter on the official website.

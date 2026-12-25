# Apna Mistri Customer app: what is simulated

> **Out of date since 25 December 2026.** The two apps now talk to each other through the server, and
> the sample data and demo timers are gone. Only the map, live location and calls are still simulated.
> The table "Real rules and demo behaviour" still helps. See [README.md](README.md).

No server is connected yet. The workers, Admin, the calls and the map in this app are played by timers and sample data. This file lists every simulated behaviour with its exact timing, so you can show it and know what to replace.

- **What the backend has to build instead:** [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md)
- **In the code:** search `src/` for `DEMO_` (timings) and `BACKEND(` (places to replace)
- **The two apps are not connected.** What you do here never shows up in the Worker app.

## Real rules and demo behaviour

Don't mix these up. The **rules** are product decisions and have to stay. The **demo behaviour** exists only so that the screens can be shown.

| Rules to keep | Value |
| --- | --- |
| Order of the talk | Price first, then time. A scheduled booking is confirmed only when both are agreed |
| Time for the customer to propose a new time after "Not yet" | 2 minutes |
| Missed countdowns that end the request | 3. "Not yet" answers don't count, only missed countdowns |
| Support is offered | After a missed countdown, or from the 3rd "Not yet" |
| Support queries | One per category |
| Days that can be booked | Today and the next 6 days, 6:00 AM–10:00 PM |
| Lowest counteroffer | PKR 300 |
| Job start and completion | Only when the customer confirms them |
| Rating | 1 to 5 stars, once per job |

## Demo logins

Usernames and passwords are in `src/services/auth/mock/demoAccounts.ts`. Every login takes 0.7 seconds.

| Username | What it shows |
| --- | --- |
| `customer` | Logs in normally |
| `expiring` | Logs in, and the session ends by itself after about 1 minute |

Any other login shows the wrong email or password message. A normal session lasts 30 days.

## The sample workers

This is the most important part: in a **scheduled** booking each worker behaves differently on purpose.

| Worker | Offer | Request | Your counteroffer | Time |
| --- | --- | --- | --- | --- |
| **Usman Ahmed** | PKR 2,500 | Interested | Accepts it | Sends the time you asked for. Accepts any other time you propose |
| **Tariq Mahmood** | PKR 2,200 | Interested | Answers the first one with a price in between, then accepts the next | Sends a time **one hour later** than you asked. **Refuses the first** time you propose, accepts the second |
| **Bilal Hussain** | PKR 2,800 | **Declines** | | |
| **Rashid Ali** | PKR 2,400 | Same as Usman | | |
| **Asif Khan** | PKR 2,100 | Same as Usman | | |

Rashid and Asif only appear in **Find Workers**.

**Example for Tariq's price:** offer 1,800 and he answers 2,000, halfway to his 2,200. If you offer almost his price (2,100), he accepts at once.

In an **urgent** booking all workers behave the same, see below.

## Scheduled booking

| Step | Time |
| --- | --- |
| The worker answers your request | 6 seconds |
| The worker answers your counteroffer | 2.5 seconds |
| The worker sends a time after the price is agreed | 3 seconds |
| The worker answers a time you propose | 3.5 seconds |
| After a missed countdown, the worker sends the same time again | 3.5 seconds |

**The 2-minute timer:** answer "Not yet" to the worker's time, and the countdown starts for **you**. This works with every worker except Bilal.
- Propose a time before it ends, and the worker answers it. When Tariq refuses your first one, you get a new 2 minutes.
- Do nothing, and it counts as missed. After the **3rd** miss the request ends. This takes a little over 6 minutes to show.

**After a worker declines or a request ends** you can choose another worker from the same search. The first one stays in the list, switched off, until you change the category or the time.

## Urgent booking

- The offers of Usman, Tariq and Bilal are there at once. In reality they would come in one by one.
- Rejecting an offer pauses the search. Rejecting all three shows "No workers".
- Every worker, also Bilal and Tariq, **accepts any counteroffer** after 2.5 seconds.
- There is no talk about the time. The booking is confirmed when you confirm the price.

## Find Workers

- Results take 0.7 seconds and are always sorted by distance, nearest first. The distances are fixed and don't depend on your address.

| Worker | Distance | Area | Free | Found under |
| --- | --- | --- | --- | --- |
| Asif Khan | 1.2 km | DHA Phase 5 | 3:00–6:00 PM | Plumber, Carpenter, Painter |
| Rashid Ali | 8.4 km | Model Town | 5:00–6:00 PM | Plumber, Electrician, AC Technician |
| Bilal Hussain | 11.8 km | Johar Town | 4:30–6:30 PM | Every category |
| Tariq Mahmood | 16.2 km | Bahria Town | 5:00–7:00 PM | Every category |
| Usman Ahmed | 19.5 km | Raiwind | 4:00–6:00 PM | Every category |

The free hours are for today, or for tomorrow once they have started. Every one-hour slot inside them can be booked.

## The job

It starts by itself **8 seconds after the booking is confirmed**, even when it is booked for another day.

| What happens | Time |
| --- | --- |
| The worker departs | 8 seconds after confirmation |
| The worker arrives. The map plays a sample trip | 25 seconds later |
| The worker asks to start | 3 seconds later |
| You answer **Not yet**: the worker asks again | 8 seconds later |
| You confirm the start: the timer runs, then the worker marks the work done | 20 seconds later |
| You confirm completion | Chat and calls close, and you can rate the worker |

The job waits for you at the start and at completion. Without your answer nothing happens, however long it takes.

## Calls

- When you call, the worker "answers" after about 4 seconds (3 s ringing, 1.2 s connecting).
- There is no real call and no sound. Mute and speaker only change their buttons.
- Workers never call you in the demo. The screen for an incoming call is ready.

## Chats

- Workers never answer what you type. Only their price, time and job messages come by themselves.
- Photos are really picked from the phone, but stay on this phone.

## 24/7 Support

| Step | Time |
| --- | --- |
| Query is received and gets a made-up ID (`SUP-12345`) | 0.9 seconds |
| Admin accepts it, and its chat opens with a greeting | 15 seconds later |
| Admin answers your first message. Later messages get no answer | 3 seconds |

A second query in the same category is refused. Queries are never closed in the demo, so a used category stays blocked until the app restarts.

## Other

- **Customer:** Ali Khan, DHA Phase 5, Lahore. The name and address can be changed, the phone number can't.
- **Calendar:** this app uses the real date. The Worker app always shows Saturday, Dec 13.
- **Maps** are drawings. Address search and moving the pin don't find a real address.
- **Registration page:** checks every field and the optional photo, but Register sends nothing anywhere. The app keeps showing the initials in Profile.
- **Ratings** are kept in the app and don't change the worker's rating.
- **Alerts:** a banner shows for 5 seconds while the app is open. There are no push notifications.
- **After a restart** all bookings, chats, support queries and profile changes are gone. The login and the language are kept.

## Small details that can surprise you

- **Tariq at the end of the day:** he sends a time one hour **earlier** when one hour later would be after 10:00 PM.
- **Tariq after a missed countdown:** he sends his time again, and once more refuses the first time you propose.
- **The job description** needs at least 4 characters before you can search.
- **Urgent times:** three windows of two hours, counted from the current hour.
- **Search understands Roman Urdu**, in both languages: "nalka" finds Plumber, "bijli" Electrician, "rang" Painter, "tarkhan" Carpenter, "thanda" AC Technician, "eent" Mason, "marammat" Repair & Maintenance.
- **"Trusted Professionals" on Home** is only a banner. It opens nothing.
- **Typed messages are never translated.** Automatic messages are written in the language that is on when they are sent.

## Suggested order for a presentation

1. Log in as `customer` and show **Find Workers** for Plumber: five workers, nearest first.
2. **Bilal**, scheduled: he declines after 6 seconds. Choose another worker.
3. **Tariq**, scheduled: offer 1,800, he answers 2,000. Agree, get a time one hour later, answer "Not yet" and show the 2-minute timer. He refuses your first time and accepts the second.
4. Follow that job: map, start, completion, rating.
5. **Urgent booking** with any worker: send a counteroffer, accepted after 2.5 seconds.
6. Raise a support query and wait 15 seconds for Admin.

## Where to change it

| What | File |
| --- | --- |
| How each worker behaves | `demoReplies` in `src/data/bookings.ts` |
| Workers and their offers | `src/data/workers.ts`, `src/services/workers/mock/mockWorkersApi.ts` |
| Answer times in a scheduled booking | `src/state/useBookingFlow.ts` |
| 2 minutes, 3 missed countdowns | `NEW_TIME_LIMIT_MS`, `MAX_MISSED_REPLIES` in `src/data/bookings.ts` |
| Urgent price talk | `src/state/useNegotiation.ts` |
| Job steps | `src/state/useJobFlow.ts`, `DEMO_TRIP_MS` in `src/data/job.ts` |
| Calls | `src/state/useCall.ts` |
| Support | `src/state/useSupportFlow.ts` |
| Logins | `src/services/auth/mock/` |

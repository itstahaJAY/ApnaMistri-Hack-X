# Apna Mistri Worker app: what is simulated

> **Out of date since 25 December 2026.** The two apps now talk to each other through the server, and
> the sample data and demo timers are gone. Only the map, live location and calls are still simulated.
> The table "Real rules and demo behaviour" still helps. See [README.md](README.md).

No server is connected yet. The customers, Admin, the calls and the map in this app are played by timers and sample data. This file lists every simulated behaviour with its exact timing, so you can show it and know what to replace.

- **What the backend has to build instead:** [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md)
- **In the code:** search `src/` for `DEMO_` (timings) and `BACKEND(` (places to replace)
- **The two apps are not connected.** What you do here never shows up in the Customer app.

## Real rules and demo behaviour

Don't mix these up. The **rules** are product decisions and have to stay. The **demo behaviour** exists only so that the screens can be shown.

| Rules to keep | Value |
| --- | --- |
| Order of the talk | Price first, then time. A time can't be discussed before the price is agreed |
| Time for the customer to propose a new time after "Not yet" | 2 minutes |
| Missed countdowns that end the request | 3 |
| Support is offered | After a missed countdown, or from the 3rd "Not yet" |
| Support queries | One per category |
| Job timer | Starts only after the customer approves the start |
| Job completed | Only after the customer confirms it. Then chat and calls are closed |

## Demo logins

Usernames and passwords are in `src/services/auth/mock/demoAccounts.ts`. Every login takes 0.7 seconds.

| Username | What it shows |
| --- | --- |
| `approved` | Logs in normally |
| `pending` | "Under review" first. Admin "approves" it 20 seconds after the first try: tap **Check Again** then |
| `rejected` | Rejected, with the reason "CNIC front photo was blurry. Please upload a clear photo." |
| `suspended` | Account suspended |
| `expiring` | Logs in, and the session ends by itself after about 1 minute |

Any other login shows the wrong username or password message. A normal session lasts 30 days.

## The three requests

This is the most important part: each customer behaves differently on purpose.

| Request | Customer | Type | Starts as | Estimate |
| --- | --- | --- | --- | --- |
| AM-4915, leaking kitchen tap | Ali Khan | Scheduled, today 4:00–5:00 PM | New | PKR 2,500 |
| AM-4916, burst sink pipe | Kamran Malik | Urgent | New | PKR 2,500–2,800 |
| AM-4899, tap repair | Ali Khan | Scheduled, Wednesday 2:00–4:00 PM | Price talk already open, customer offers PKR 2,200 | PKR 2,500 |

### Price

Customers answer an offer after 2.5 seconds.

- **AM-4915 and AM-4916:** the customer answers your **first** offer with about 92% of it, rounded down to a full hundred. Offer 2,500 and they ask for 2,300. They accept your **second** offer, whatever it is.
- **AM-4899:** their offer of 2,200 is already there. Accept it, or send another price and they accept that one.

### Time

Customers answer a time after 3.5 seconds.

**AM-4915, the 2-minute timer and the missed replies**
- Send the time they asked for (today 4:00–5:00 PM): **approved at once**.
- Send any **other** time: "Not yet". The 2-minute countdown starts, and this customer **never proposes a time**, so it always runs out.
- After that you can send a time again. Their own time is still approved. Another time gives "Not yet" again.
- After the **3rd** missed countdown the request ends. This takes a little over 6 minutes to show.

**AM-4899, the customer proposes other times**
1. Your first time always gets "Not yet", even the one they asked for.
2. After 8 seconds they propose **Thursday 3:00–5:00 PM**. You are already booked then (Kamran Malik), so you have to ask for another time.
3. After 8 more seconds they propose **Friday 10:00 AM–12:00 PM**. Accept it and the booking is confirmed.
4. If you refuse Friday too, they have no more times and the countdown runs out. They approve the next time you send.

**AM-4916, urgent**
- There is no time to agree on. The booking is confirmed as soon as the price is agreed.

## Doing a job

Open any confirmed booking. Bookings can be started right away, whatever their date is.

| Step | What you do | What happens by itself |
| --- | --- | --- |
| Confirmed | Tap **Ready to Depart** | The sample trip on the map plays for 90 seconds |
| Departed | | After **8 seconds the customer calls you**, once per job. It rings until you answer or decline |
| Arrived | Tap **I've Arrived**, at any moment. You don't have to wait for the map | |
| Start | Ask to start the job | The customer approves after 2.5 seconds and the timer starts |
| Finish | Ask for completion | The customer confirms after 6 seconds. The price is added to your earnings |

The customer always says yes here. "Not yet" to a start, and a customer who never confirms, can't be shown in this app.

## Calls

- When you call, the customer "answers" after about 4 seconds (3 s ringing, 1.2 s connecting).
- There is no real call and no sound. Mute and speaker only change their buttons.
- Calls and chat are closed once a job is completed.

## Chats

- Customers never write back to what you type. Only their price and time answers come by themselves.
- Photos are really picked from the phone, but stay on this phone.

## 24/7 Support

| Step | Time |
| --- | --- |
| Query is received and gets a made-up ID (`SUP-12345`) | 0.9 seconds |
| Admin accepts it, and its chat opens with a greeting | 15 seconds later |
| Admin answers your first message. Later messages get no answer | 3 seconds |

A second query in the same category is refused. Queries are never closed in the demo, so a used category stays blocked until the app restarts.

## Sample data

- **Worker:** Usman Ahmed, Plumber, rating 4.9. The location and 98% completion rate on Home are fixed.
- **Upcoming bookings:** Ali Khan (Mon, Dec 15, 2:00–6:00 PM, PKR 2,500), Zainab Bibi (Tue, Dec 16, 10:00 AM–1:00 PM, PKR 3,200), Kamran Malik (Thu, Dec 18, 3:00–5:00 PM, PKR 1,800)
- **Completed booking:** Ali Khan, tap installation (Dec 8, PKR 2,500)
- **Calendar:** "Today" is always Saturday, Dec 13, to match the sample bookings.
- **Schedule:** Monday to Saturday, 9:00 AM–7:00 PM. Sunday is off.
- **Earnings on the first start:** PKR 5,200 today from 2 jobs, 856 jobs and PKR 2,085,400 in total, and a monthly goal of PKR 40,000.
- **Schedule check:** you can't send a time that overlaps another booking, or a time you already proposed to another customer. Working hours are not checked.
- **Go Online / Go Offline** only changes its own button.

## Other

- **Registration page:** checks every field, but Submit sends nothing anywhere.
- **Alerts:** a banner shows for 5 seconds while the app is open. There are no push notifications.
- **After a restart** all requests, bookings, chats and support queries start again. The login, the language, the earnings and the monthly goal are kept.

## Small details that can surprise you

- **Earnings don't go up a second time.** Each booking counts once, and earnings survive a restart. If you complete the same booking again after a restart, nothing is added.
- **"Today's earnings" can be 0.** The sample payments get their dates the first time the app opens on a phone. The next day, yesterday's jobs no longer count as today's.
- **To repeat a request**, restart the app. A request that ended, was declined or was confirmed doesn't come back by itself.
- **AM-4915 is still approved after a "Not yet"** if you then send the time Ali Khan asked for.
- **An urgent booking has no time slot**, so it doesn't block the schedule.
- **Typed messages are never translated.** Automatic messages are written in the language that is on when they are sent.

## Suggested order for a presentation

1. Log in as `rejected` to show the reason, then as `approved`.
2. **AM-4916** (Kamran): urgent booking, price talk, confirmed without a time.
3. **AM-4899** (Ali): accept 2,200, send a time, get "Not yet", ask again after Thursday, accept Friday.
4. **AM-4915** (Ali): agree on a price, send a different time and show the 2-minute timer. Let it run in the background.
5. Do one job from Ready to Depart to completion, and answer the customer's call on the way.
6. Show Earnings, then raise a support query and wait 15 seconds for Admin.

## Where to change it

| What | File |
| --- | --- |
| How each customer answers times | `demoTimeReplies` in `src/data/requests.ts` |
| Price and time answers, 92% counteroffer | `src/state/useRequestFlow.ts` |
| 2 minutes, 3 missed replies | `NEW_TIME_LIMIT_MS`, `MAX_MISSED_REPLIES` in `src/data/requests.ts` |
| Start and completion answers | `src/state/useJobFlow.ts` |
| Map trip | `src/components/job/EnRouteMapCard.tsx` |
| Calls | `src/state/useCall.ts`, `src/state/useIncomingCalls.ts` |
| Support | `src/state/useSupportFlow.ts` |
| Logins | `src/services/auth/mock/` |

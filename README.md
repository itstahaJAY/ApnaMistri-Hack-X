# Apna Mistri: Worker app

Workers use this app to answer job requests, agree on a price and time, do the job and follow their earnings. Built with Expo (React Native) for Android and iOS.

Accounts, bookings, chat, ratings and support run on the server in `Frontend/Server`. The map, live location, calls and push notifications are not real yet, see [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md). The Customer app is a separate project and shares no files with this one.

## Run it

You need Node.js and the Expo Go app on your phone, with the phone on the same Wi-Fi as the computer.

```
npm install
npx expo start
```

Scan the QR code with Expo Go.

The app needs the server for login. Start it first, from the `Frontend` folder:

```
npm --prefix Server start
```

**Register** in the app opens the page in `registration-web`, which the server shows. The demo logins are in `Server/demo-accounts.mjs`. When the server runs somewhere else, set `EXPO_PUBLIC_SERVER_URL` before `npx expo start`.

Before you commit: `npx tsc --noEmit` and `npx expo lint`.

## Languages

The app and the registration page are in English and Roman Urdu. People switch on the Welcome screen or in Profile, and the phone remembers the choice.

Write every text on a screen in English inside `t('...')`, and add its Roman Urdu to `src/i18n/romanUrdu.ts`. A text that is missing there shows in English. New routes call `useLanguage()`, so that they change at once. The registration page has its own list in `registration-web/language.js`.

## Folders

| Folder | What's in it |
| --- | --- |
| `src/app/` | Routes (Expo Router), one file per screen |
| `src/screens/`, `src/components/` | The screens and their parts |
| `src/state/`, `src/data/` | App state, and the types of the data |
| `src/i18n/` | English and Roman Urdu |
| `src/live/` | Keeps requests, jobs and support equal to the server |
| `src/services/` | Calls to the server: login, session, profile and settings |
| `registration-web/` | The worker registration website |
| `admin-prototype/` | The first design of the Admin dashboard. The real one is in `Server/admin` |

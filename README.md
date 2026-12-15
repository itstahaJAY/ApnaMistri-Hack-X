# Apna Mistri: Worker app

Workers use this app to answer job requests, agree on a price and time, do the job and follow their earnings. Built with Expo (React Native) for Android and iOS.

It is frontend only: the server and the customer's side are simulated. [BACKEND_HANDOFF.md](BACKEND_HANDOFF.md) lists everything the backend has to provide. The Customer app is a separate project and shares no files with this one.

## Run it

You need Node.js and the Expo Go app on your phone, with the phone on the same Wi-Fi as the computer.

```
npm install
npx expo start
```

Scan the QR code with Expo Go.

**Register** in the app opens the registration page from this computer, so start that too:

```
npm run registration
```

It runs on port 8090. Demo logins are in `src/services/auth/mock/demoAccounts.ts`.

Before you commit: `npx tsc --noEmit` and `npx expo lint`.

## Folders

| Folder | What's in it |
| --- | --- |
| `src/app/` | Routes (Expo Router), one file per screen |
| `src/screens/`, `src/components/` | The screens and their parts |
| `src/state/`, `src/data/` | App state, and the sample data with its types |
| `src/services/` | Login behind an interface, with a mock server to replace |
| `registration-web/` | The worker registration website |
| `admin-prototype/` | The Admin dashboard prototype. Open `index.html` in a browser |

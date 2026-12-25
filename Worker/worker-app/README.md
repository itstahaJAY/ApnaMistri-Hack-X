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

## If something doesn't work

| Problem | Fix |
| --- | --- |
| `Cannot determine the project's Expo SDK version` or `expo is not installed` | Run `npm install` in this folder first |
| `Unknown command: "expo"` | The command starts with `npx`, not `npm`: `npx expo start` |
| The phone doesn't connect, and the project isn't listed in Expo Go | Use the same Wi-Fi on both, without mobile data or a VPN. Then open `http://<address under the QR code>:<port>/status` in the phone's browser. If it doesn't load, allow **Node.js JavaScript Runtime** for Private and Public in "Allow an app through Windows Firewall" |
| The Wi-Fi blocks it, e.g. at a university or office | Connect the computer to the phone's hotspot, not `--tunnel`: the app looks for the server on the computer that Expo runs on |
| The port is in use | The Customer app is probably running. Answer **yes** to use another port |
| Register doesn't open the page | Start the server: `npm --prefix Server start` in the `Frontend` folder |
| The app shows old screens | Stop with Ctrl+C and run `npx expo start --clear` |
| `git clone` stops with `RPC failed` or `early EOF` | The connection dropped. Try again with `git -c http.version=HTTP/1.1 clone --depth 1 -b worker-frontend https://github.com/tachiiB/Apna-Mistri.git` |

Don't run `npm audit fix --force`, even when npm suggests it. It can change package versions and break the app.

To get the latest version, run `git pull` in this folder.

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

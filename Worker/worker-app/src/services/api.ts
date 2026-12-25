import Constants from 'expo-constants';

/** The port in Server/server.mjs. */
const PORT = 4000;
const TIMEOUT_MS = 6000;

/**
 * The server runs on the computer that also runs Expo, so the phone already knows its address.
 * Set EXPO_PUBLIC_SERVER_URL when it runs somewhere else.
 */
export function serverUrl() {
  const set = process.env.EXPO_PUBLIC_SERVER_URL;
  if (set) return set.replace(/\/+$/, '');
  const computer = Constants.expoConfig?.hostUri?.split(':')[0];
  return computer ? `http://${computer}:${PORT}` : null;
}

/** The address of a photo that the server keeps. */
export const photoUrl = (path: string) => `${serverUrl()}${path}`;

let accessToken: string | null = null;
let renewSession = async () => {};

/** `AuthProvider` keeps these two up to date. */
export function setAccessToken(token: string | null) {
  accessToken = token;
}
export function setRenewSession(renew: () => Promise<void>) {
  renewSession = renew;
}

type Options = { body?: unknown; timeout?: number };

async function send<T>(path: string, { body, timeout = TIMEOUT_MS }: Options) {
  const url = serverUrl();
  if (!url) throw new Error('The address of the server is not known');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url + path, {
      signal: controller.signal,
      headers: {
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      ...(body !== undefined && { method: 'POST', body: JSON.stringify(body) }),
    });
    return { status: response.status, data: (await response.json()) as T };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Asks the server for something, or sends it `body`. Rejects when the server cannot be reached.
 * When the access token has just ended, the session is renewed and the call is made once more.
 */
export async function call<T>(path: string, options: Options = {}) {
  const used = accessToken;
  const answer = await send<T>(path, options);
  if (answer.status !== 401 || !used) return answer;
  if (used === accessToken) await renewSession();
  return accessToken && accessToken !== used ? send<T>(path, options) : answer;
}

import * as SecureStore from 'expo-secure-store';

import type { Session } from './types';

/** The tokens are encrypted by the phone (Keychain or Keystore). The password is never saved. */
const KEY = 'customer-session';

export async function readSession(): Promise<Session | null> {
  try {
    const text = await SecureStore.getItemAsync(KEY);
    return text ? (JSON.parse(text) as Session) : null;
  } catch {
    return null;
  }
}

/** When saving fails the customer stays logged in, but only until the app is closed. */
export async function saveSession(session: Session) {
  try {
    await SecureStore.setItemAsync(KEY, JSON.stringify(session));
  } catch (error) {
    console.warn('Could not save the session', error);
  }
}

export async function clearSession() {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch (error) {
    console.warn('Could not remove the session', error);
  }
}

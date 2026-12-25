import * as SecureStore from 'expo-secure-store';

import type { WorkerProfile } from '../../data/profile';
import type { Session } from './types';

/**
 * The tokens and the profile are encrypted by the phone (Keychain or Keystore). They are apart
 * because one value should stay under 2 KB. The password is never saved.
 */
const SESSION_KEY = 'worker-session';
const PROFILE_KEY = 'worker-profile';

async function read<T>(key: string): Promise<T | null> {
  try {
    const text = await SecureStore.getItemAsync(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

/** When saving fails the worker stays logged in, but only until the app is closed. */
async function save(key: string, value: Session | WorkerProfile) {
  try {
    await SecureStore.setItemAsync(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Could not save the session', error);
  }
}

export const saveSession = (session: Session) => save(SESSION_KEY, session);
export const saveProfile = (profile: WorkerProfile) => save(PROFILE_KEY, profile);

/** The worker who was logged in when the app was closed. */
export async function readSaved() {
  const [session, profile] = await Promise.all([
    read<Session>(SESSION_KEY),
    read<WorkerProfile>(PROFILE_KEY),
  ]);
  return session && profile ? { session, profile } : null;
}

export async function clearSaved() {
  try {
    await Promise.all([SESSION_KEY, PROFILE_KEY].map((key) => SecureStore.deleteItemAsync(key)));
  } catch (error) {
    console.warn('Could not remove the session', error);
  }
}

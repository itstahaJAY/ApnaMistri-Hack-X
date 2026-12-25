import type { WorkerProfile } from '../data/profile';
import { call } from './api';

/** The profile on the server, after saving `changed` when it is given. */
export async function syncProfile(changed?: WorkerProfile) {
  const { status, data } = await call<WorkerProfile>('/me', { body: changed });
  if (status !== 200) throw new Error(`The server answered ${status}`);
  return data;
}

import type { Category } from '../data/categories';
import type { Worker } from '../data/workers';
import { call, photoUrl } from './api';

/** A worker as the server sends them. */
export type ServerWorker = Omit<Worker, 'avatar'> & { photo: string | null };

export const toWorker = ({ photo, ...worker }: ServerWorker): Worker => ({
  ...worker,
  // Without a photo the circle stays empty.
  avatar: { uri: photo ? photoUrl(photo) : undefined },
});

/** The approved workers of a category, or of all of them. The best rated come first. */
export async function findWorkers(category: Category | null) {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  const { status, data } = await call<ServerWorker[]>(`/workers${query}`);
  if (status !== 200) throw new Error(`The server answered ${status}`);
  return data.map(toWorker);
}
